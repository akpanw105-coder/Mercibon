import { Repository } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import {
  ConfigurationError,
  NotFoundError,
  SupabaseServiceError,
  ValidationError,
} from '@/lib/errors/app-error';
import type { CustomerType } from './customers.repository';
import type { PaymentMethod, SaleRecord, SaleStatus } from './sales.repository';
import type { Database, TypedSupabaseClient } from '@/types/database';

type SaleInsert = Database['public']['Tables']['sales']['Insert'];
type SaleItemInsert = Database['public']['Tables']['sale_items']['Insert'];
type FinanceInsert = Database['public']['Tables']['finance']['Insert'];
type MovementInsert = Database['public']['Tables']['inventory_movements']['Insert'];

/**
 * Sales workflow repository (Module 6C — Sales Workflow & Business Logic).
 *
 * Owns the write side of the sales ledger that Module 6A deliberately left
 * unimplemented: sale creation, `sale_items` lines, stock deduction, SALE
 * `inventory_movements`, INCOME `finance` entries and customer credit-balance
 * updates, plus cancellation that reverses every side effect in the opposite
 * order while preserving the audit trail.
 *
 * The workflow follows the Purchases `receiveGoods` pattern: primary inventory
 * and customer writes go through the regular RLS-aware client, while `finance`
 * rows (which RLS restricts to finance/admin roles) and compensating deletes
 * go through the lazily-created service-role client. Every step after the
 * header insert is wrapped in compensating rollback so a failure at any point
 * leaves the ledger untouched.
 */

export interface SaleWorkflowItemInput {
  readonly product_id: string;
  readonly unit_name: string;
  readonly quantity: number;
  readonly unit_price: number;
}

export interface CreateSaleInput {
  readonly invoice_number: string;
  readonly customer_id?: string | null;
  readonly payment_method: PaymentMethod;
  readonly amount_paid: number;
  readonly discount_amount?: number;
  readonly due_date?: string | null;
  readonly sold_by_staff_id?: string | null;
  readonly notes?: string | null;
  readonly items: readonly SaleWorkflowItemInput[];
}

/** Row shape loaded when resolving the customer for a sale. */
interface SaleCustomerRow {
  readonly id: string;
  readonly name: string;
  readonly credit_limit: number;
  readonly current_credit_balance: number;
  readonly customer_type: CustomerType;
  readonly is_active: boolean;
}

/** Row shape loaded when resolving products for a sale. */
interface SaleProductRow {
  readonly id: string;
  readonly name: string;
  readonly base_unit: string;
  readonly is_active: boolean;
  readonly current_stock_base: number;
  readonly cost_price_base: number;
}

interface UnitConversionFactorRow {
  readonly product_id: string;
  readonly unit_name: string;
  readonly conversion_factor: number;
}

/** Computed payment posture shared by validation and the writes. */
interface PaymentPosture {
  readonly subtotal: number;
  readonly discount: number;
  readonly netAmount: number;
  readonly amountPaid: number;
  readonly balanceDue: number;
  readonly status: SaleStatus;
}

/** A product's aggregated sale impact in base units. */
interface ProductSaleImpact {
  base: number;
  readonly originalStock: number;
}

/** Sale header columns needed to cancel a sale. */
interface CancelSaleRow {
  readonly id: string;
  readonly invoice_number: string;
  readonly customer_id: string | null;
  readonly status: SaleStatus;
  readonly payment_method: PaymentMethod;
  readonly amount_paid: number;
  readonly balance_due: number;
}

/** Line-item columns needed to reverse a sale's inventory impact. */
interface CancelSaleItemRow {
  readonly product_id: string;
  readonly unit_name: string;
  readonly quantity: number;
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function roundQuantity(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * Converts a quantity expressed in a product's trade unit into base-unit
 * quantities using the product's unit-conversion rows. Unknown units and the
 * literal base unit convert 1:1 (mirrors the Purchases receiving flow).
 */
function resolveConversionFactor(
  conversions: readonly UnitConversionFactorRow[],
  productId: string,
  unitName: string,
): number {
  const normalized = unitName?.trim().toLowerCase();
  if (!normalized || normalized === 'base') {
    return 1;
  }
  const match = conversions.find(
    (conversion) =>
      conversion.product_id === productId &&
      conversion.unit_name.trim().toLowerCase() === normalized,
  );
  return match ? toNumber(match.conversion_factor) || 1 : 1;
}

/** Ledger account credited by each upfront payment method. */
function accountNameFor(method: PaymentMethod): string {
  switch (method) {
    case 'BANK_TRANSFER':
      return 'Bank';
    default:
      return 'Cash';
  }
}

/**
 * Computes the money fields and derives the sale status from the payment
 * combination. Rejects overpayments, cash sales that are not fully settled,
 * prepaid credit sales and split payments that settle in full.
 */
function resolvePaymentPosture(
  items: readonly SaleWorkflowItemInput[],
  discountAmount: number,
  amountPaid: number,
  paymentMethod: PaymentMethod,
): RepositoryResultOk<PaymentPosture> | RepositoryResultErr {
  const subtotal = roundMoney(
    items.reduce(
      (sum, item) => sum + toNumber(item.quantity) * toNumber(item.unit_price),
      0,
    ),
  );
  const discount = roundMoney(toNumber(discountAmount));
  if (discount < 0) {
    return repositoryFail(new ValidationError('"discountAmount" cannot be negative.'));
  }
  if (discount > subtotal) {
    return repositoryFail(
      new ValidationError('The discount cannot exceed the sale subtotal.'),
    );
  }
  const netAmount = roundMoney(subtotal - discount);
  const paid = roundMoney(toNumber(amountPaid));
  if (paid < 0) {
    return repositoryFail(new ValidationError('"amountPaid" cannot be negative.'));
  }

  let status: SaleStatus = 'COMPLETED';
  let balanceDue = roundMoney(netAmount - paid);

  switch (paymentMethod) {
    case 'CASH':
    case 'BANK_TRANSFER':
      if (paid < netAmount) {
        return repositoryFail(
          new ValidationError(
            'A cash/bank-transfer sale must be fully settled at checkout.',
          ),
        );
      }
      if (paid > netAmount) {
        return repositoryFail(
          new ValidationError('The amount paid cannot exceed the net total.'),
        );
      }
      status = 'COMPLETED';
      balanceDue = 0;
      break;
    case 'CREDIT':
      if (paid > 0) {
        return repositoryFail(
          new ValidationError(
            'A credit sale cannot be prepaid; use CASH, BANK_TRANSFER or SPLIT for upfront payment.',
          ),
        );
      }
      status = 'FULL_CREDIT';
      balanceDue = netAmount;
      break;
    case 'SPLIT':
      if (paid <= 0) {
        return repositoryFail(
          new ValidationError(
            'A split payment must include an upfront amount; use CREDIT for a fully deferred sale.',
          ),
        );
      }
      if (paid >= netAmount) {
        return repositoryFail(
          new ValidationError(
            'A split payment must leave an unpaid balance; use CASH or BANK_TRANSFER for full settlement.',
          ),
        );
      }
      status = 'PARTIAL_CREDIT';
      balanceDue = roundMoney(netAmount - paid);
      break;
  }

  return repositoryOk({ subtotal, discount, netAmount, amountPaid: paid, balanceDue, status });
}

export class SaleWorkflowRepository extends Repository<
  SaleRecord,
  CreateSaleInput,
  never
> {
  protected readonly tableName = 'sales';

  private readonly adminFactory: (() => TypedSupabaseClient) | null;

  constructor(
    client: TypedSupabaseClient | null = null,
    adminFactory: (() => TypedSupabaseClient) | null = null,
  ) {
    super(client);
    this.adminFactory = adminFactory;
  }

  /**
   * Service-role client reserved for the finance writes and compensating
   * deletes the RLS policies restrict to finance/admin roles. Created lazily
   * because the factory validates the SUPABASE_SERVICE_ROLE_KEY environment
   * variable.
   */
  private get admin(): TypedSupabaseClient {
    if (!this.adminFactory) {
      throw new ConfigurationError(
        'SaleWorkflowRepository has no admin client factory injected. ' +
          'Pass one when the sale flow needs finance or rollback writes.',
      );
    }
    return this.adminFactory();
  }

  private async createFinanceEntry(params: {
    readonly amount: number;
    readonly description: string;
    readonly referenceId: string;
    readonly accountName: string;
    readonly staffId?: string | null;
  }): Promise<RepositoryResultOk<null> | RepositoryResultErr> {
    const row: FinanceInsert = {
      entry_type: 'INCOME',
      amount: toNumber(params.amount),
      account_name: params.accountName,
      description: params.description,
      transaction_date: new Date().toISOString().slice(0, 10),
      reference_type: 'sale',
      reference_id: params.referenceId,
      logged_by_staff_id: params.staffId ?? null,
    };
    const { error } = await this.admin.from('finance').insert(row);
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to record the finance entry.', { cause: error }),
      );
    }
    return repositoryOk(null);
  }

  /** Removes the rows created by a failed sale and their cascades. */
  private async purgeSale(saleId: string): Promise<void> {
    await this.admin.from('sale_items').delete().eq('sale_id', saleId);
    await this.admin.from('sales').delete().eq('id', saleId);
  }

  /**
   * Undoes the inventory/finance side effects applied by a failed sale
   * creation, restoring every product to its pre-sale stock value.
   */
  private async rollbackCreatedSale(
    saleId: string,
    impacts: ReadonlyArray<{ readonly productId: string; readonly product: SaleProductRow }>,
    includeFinance: boolean,
  ): Promise<void> {
    await this.admin
      .from('inventory_movements')
      .delete()
      .eq('reference_id', saleId)
      .eq('reference_type', 'sale');
    for (const entry of impacts) {
      await this.supabase
        .from('products')
        .update({ current_stock_base: toNumber(entry.product.current_stock_base) })
        .eq('id', entry.productId);
    }
    if (includeFinance) {
      await this.admin
        .from('finance')
        .delete()
        .eq('reference_id', saleId)
        .eq('reference_type', 'sale');
    }
    await this.purgeSale(saleId);
  }

  /**
   * Creates a sale end to end: validates the request, customer, products and
   * stock, then writes the header, line items, stock deduction, SALE
   * movements, INCOME finance entry and customer credit balance. Any write
   * failure rolls the whole sale back so the ledger is never left partial.
   */
  async createSale(
    input: CreateSaleInput,
  ): Promise<RepositoryResultOk<SaleRecord> | RepositoryResultErr> {
    const items = input.items ?? [];
    if (items.length === 0) {
      return repositoryFail(new ValidationError('A sale must include at least one item.'));
    }

    const invoiceNumber = input.invoice_number.trim();
    if (!invoiceNumber) {
      return repositoryFail(new ValidationError('An invoice number is required.'));
    }

    // 1 + 2. Request + duplicate invoice validation.
    const { data: existing, error: duplicateError } = await this.supabase
      .from('sales')
      .select('id')
      .eq('invoice_number', invoiceNumber)
      .maybeSingle();
    if (duplicateError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to verify the invoice number.', {
          cause: duplicateError,
        }),
      );
    }
    if (existing) {
      return repositoryFail(
        new ValidationError('An invoice with this number already exists.'),
      );
    }

    // 3. Validate the customer when one is attached.
    let customer: SaleCustomerRow | null = null;
    if (input.customer_id) {
      const { data, error } = await this.supabase
        .from('customers')
        .select(
          'id, name, credit_limit, current_credit_balance, customer_type, is_active',
        )
        .eq('id', input.customer_id)
        .maybeSingle()
        .returns<SaleCustomerRow | null>();
      if (error) {
        return repositoryFail(
          new SupabaseServiceError('Failed to load the customer.', { cause: error }),
        );
      }
      if (!data) {
        return repositoryFail(new NotFoundError('Customer not found.'));
      }
      if (!data.is_active) {
        return repositoryFail(
          new ValidationError('This customer is inactive and cannot be billed.'),
        );
      }
      customer = data;
    }

    // 4. Payment posture — derived status, balances and overpayment checks.
    const posture = resolvePaymentPosture(
      items,
      toNumber(input.discount_amount),
      toNumber(input.amount_paid),
      input.payment_method,
    );
    if (posture.error) {
      return posture;
    }

    const isCreditSale =
      posture.data.status === 'FULL_CREDIT' || posture.data.status === 'PARTIAL_CREDIT';
    if (isCreditSale && !customer) {
      return repositoryFail(
        new ValidationError('A credit sale must be linked to a customer.'),
      );
    }

    let dueDate: string | null = null;
    if (input.due_date) {
      dueDate = input.due_date.slice(0, 10);
    } else if (isCreditSale) {
      const date = new Date();
      date.setDate(date.getDate() + 30);
      dueDate = date.toISOString().slice(0, 10);
    }

    if (customer && posture.data.balanceDue > 0) {
      const projectedBalance = roundMoney(
        toNumber(customer.current_credit_balance) + posture.data.balanceDue,
      );
      if (toNumber(customer.credit_limit) > 0 && projectedBalance > toNumber(customer.credit_limit)) {
        return repositoryFail(
          new ValidationError(
            `This sale would exceed the customer's credit limit (${roundMoney(
              toNumber(customer.credit_limit),
            )}).`,
          ),
        );
      }
    }

    // 5. Validate products exist and are sellable.
    const productIds = [...new Set(items.map((item) => item.product_id))];
    const { data: productRows, error: productError } = await this.supabase
      .from('products')
      .select('id, name, base_unit, is_active, current_stock_base, cost_price_base')
      .in('id', productIds)
      .returns<SaleProductRow[]>();
    if (productError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load products.', { cause: productError }),
      );
    }
    const productById = new Map<string, SaleProductRow>(
      (productRows ?? []).map((product) => [product.id, product]),
    );

    const { data: conversionRows, error: conversionError } = await this.supabase
      .from('unit_conversions')
      .select('product_id, unit_name, conversion_factor')
      .in('product_id', productIds)
      .returns<UnitConversionFactorRow[]>();
    if (conversionError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load unit conversions.', {
          cause: conversionError,
        }),
      );
    }
    const conversions = conversionRows ?? [];

    // 6. Validate available stock (base-unit quantities, aggregated per product).
    const impacts = new Map<string, ProductSaleImpact>();
    for (const item of items) {
      const product = productById.get(item.product_id);
      if (!product) {
        return repositoryFail(new NotFoundError('Product not found.'));
      }
      if (!product.is_active) {
        return repositoryFail(
          new ValidationError('This product is inactive and cannot be sold.'),
        );
      }
      const factor = resolveConversionFactor(conversions, item.product_id, item.unit_name);
      const base = roundQuantity(toNumber(item.quantity) * factor);
      const impact = impacts.get(item.product_id) ?? {
        base: 0,
        originalStock: toNumber(product.current_stock_base),
      };
      impact.base = roundQuantity(impact.base + base);
      impacts.set(item.product_id, impact);
    }
    for (const [productId, impact] of impacts.entries()) {
      if (impact.base > impact.originalStock) {
        return repositoryFail(
          new ValidationError(
            `Insufficient stock for "${productById.get(productId)?.name ?? productId}": ` +
              `${impact.originalStock} available, ${impact.base} required.`,
          ),
        );
      }
    }

    // 7. Create the sale header.
    const salePayload: SaleInsert = {
      invoice_number: invoiceNumber,
      customer_id: input.customer_id ?? null,
      total_amount: posture.data.subtotal,
      discount_amount: posture.data.discount,
      net_amount: posture.data.netAmount,
      amount_paid: posture.data.amountPaid,
      balance_due: posture.data.balanceDue,
      payment_method: input.payment_method,
      status: posture.data.status,
      due_date: dueDate,
      sold_by_staff_id: input.sold_by_staff_id ?? null,
      notes: input.notes?.trim() || null,
    };
    const { data: saleRow, error: saleError } = await this.supabase
      .from('sales')
      .insert(salePayload)
      .select('*')
      .single()
      .returns<SaleRecord | null>();
    if (saleError || !saleRow) {
      return repositoryFail(
        new SupabaseServiceError('Failed to create the sale.', { cause: saleError }),
      );
    }
    const saleId = saleRow.id;

    // 8. Create the sale line items.
    const itemRows: SaleItemInsert[] = items.map((item) => ({
      sale_id: saleId,
      product_id: item.product_id,
      unit_name: item.unit_name.trim(),
      quantity: toNumber(item.quantity),
      unit_price: toNumber(item.unit_price),
      subtotal: roundMoney(toNumber(item.quantity) * toNumber(item.unit_price)),
    }));
    const { error: itemsError } = await this.supabase.from('sale_items').insert(itemRows);
    if (itemsError) {
      await this.purgeSale(saleId);
      return repositoryFail(
        new SupabaseServiceError('Failed to record the sale line items.', {
          cause: itemsError,
        }),
      );
    }

    // 9. Deduct inventory (regular RLS-aware client).
    const deducted: Array<{ readonly productId: string; readonly product: SaleProductRow }> = [];
    for (const [productId, impact] of impacts.entries()) {
      const product = productById.get(productId);
      if (!product) {
        continue;
      }
      const next = roundQuantity(impact.originalStock - impact.base);
      const { error } = await this.supabase
        .from('products')
        .update({ current_stock_base: next })
        .eq('id', productId);
      if (error) {
        await this.rollbackCreatedSale(saleId, deducted, false);
        return repositoryFail(
          new SupabaseServiceError('Failed to deduct stock for the sale.', {
            cause: error,
          }),
        );
      }
      deducted.push({ productId, product });
    }

    // 10. Record the SALE inventory movements (one row per product).
    const movementRows: MovementInsert[] = [...impacts.entries()].map(
      ([productId, impact]) => {
        const product = productById.get(productId);
        return {
          product_id: productId,
          type: 'SALE',
          quantity_delta_base: -impact.base,
          unit_cost_base: product ? toNumber(product.cost_price_base) : null,
          reference_type: 'sale',
          reference_id: saleId,
          created_by_staff_id: input.sold_by_staff_id ?? null,
        };
      },
    );
    const { error: movementError } = await this.supabase
      .from('inventory_movements')
      .insert(movementRows);
    if (movementError) {
      await this.rollbackCreatedSale(saleId, deducted, false);
      return repositoryFail(
        new SupabaseServiceError('Failed to record the stock movement.', {
          cause: movementError,
        }),
      );
    }

    // 11. Record the INCOME finance entry for the amount settled now.
    if (posture.data.amountPaid > 0) {
      const financeResult = await this.createFinanceEntry({
        amount: posture.data.amountPaid,
        accountName: accountNameFor(input.payment_method),
        description: `Sale ${invoiceNumber}`,
        referenceId: saleId,
        staffId: input.sold_by_staff_id ?? null,
      });
      if (financeResult.error) {
        await this.rollbackCreatedSale(saleId, deducted, false);
        return financeResult;
      }
    }

    // 12. Update the customer's credit balance when credit is outstanding.
    if (customer && posture.data.balanceDue > 0) {
      const newBalance = roundMoney(
        toNumber(customer.current_credit_balance) + posture.data.balanceDue,
      );
      const { data: updated, error: balanceError } = await this.supabase
        .from('customers')
        .update({ current_credit_balance: newBalance })
        .eq('id', customer.id)
        .select('current_credit_balance')
        .single()
        .returns<{ readonly current_credit_balance: number } | null>();
      if (balanceError || !updated) {
        await this.rollbackCreatedSale(saleId, deducted, true);
        return repositoryFail(
          new SupabaseServiceError('Failed to update the customer balance.', {
            cause: balanceError,
          }),
        );
      }
    }

    return repositoryOk(saleRow);
  }

  /**
   * Undoes every side effect of a failed cancellation: re-adds the customer
   * balance, deletes the finance reversal row and RETURN movements, and
   * restores the stock that had been returned to the shelves.
   */
  private async rollbackCancelledSale(
    id: string,
    customerId: string | null,
    customerOriginalBalance: number | null,
    impacts: ReadonlyMap<string, ProductSaleImpact>,
    financeInserted: boolean,
    movementsInserted: boolean,
    stockRestored: boolean,
  ): Promise<void> {
    if (customerId && customerOriginalBalance !== null) {
      await this.supabase
        .from('customers')
        .update({ current_credit_balance: customerOriginalBalance })
        .eq('id', customerId);
    }
    if (financeInserted) {
      await this.admin
        .from('finance')
        .delete()
        .eq('reference_id', id)
        .eq('reference_type', 'sale');
    }
    if (movementsInserted) {
      await this.admin
        .from('inventory_movements')
        .delete()
        .eq('reference_id', id)
        .eq('reference_type', 'sale');
    }
    if (stockRestored) {
      for (const [productId, impact] of impacts.entries()) {
        await this.supabase
          .from('products')
          .update({ current_stock_base: impact.originalStock })
          .eq('id', productId);
      }
    }
  }

  /**
   * Cancels a sale by reversing the creation workflow in the opposite order:
   * customer balance, finance entry, RETURN movements, stock restoration and
   * finally the CANCELLED status. No rows are ever deleted — the original
   * movements and finance entry stay as the audit trail and compensating rows
   * are added against the same `sale` reference.
   */
  async cancelSale(
    id: string,
    cancelledByStaffId?: string | null,
  ): Promise<RepositoryResultOk<SaleRecord> | RepositoryResultErr> {
    const { data: current, error: loadError } = await this.supabase
      .from('sales')
      .select(
        'id, invoice_number, customer_id, status, payment_method, amount_paid, balance_due',
      )
      .eq('id', id)
      .maybeSingle()
      .returns<CancelSaleRow | null>();
    if (loadError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the sale.', { cause: loadError }),
      );
    }
    if (!current) {
      return repositoryFail(new NotFoundError('Sale not found.'));
    }
    if (current.status === 'CANCELLED') {
      return repositoryFail(new ValidationError('This sale is already cancelled.'));
    }

    const { data: itemRows, error: itemError } = await this.supabase
      .from('sale_items')
      .select('product_id, unit_name, quantity')
      .eq('sale_id', id)
      .returns<CancelSaleItemRow[]>();
    if (itemError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the sale line items.', {
          cause: itemError,
        }),
      );
    }
    const saleItems = itemRows ?? [];

    // Resolve the per-product base-unit quantities to reverse.
    const productIds = [...new Set(saleItems.map((item) => item.product_id))];
    const { data: productRows, error: productError } = await this.supabase
      .from('products')
      .select('id, current_stock_base')
      .in('id', productIds)
      .returns<Array<{ readonly id: string; readonly current_stock_base: number }>>();
    if (productError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load product stock.', { cause: productError }),
      );
    }
    const stockById = new Map(
      (productRows ?? []).map((product) => [product.id, product]),
    );

    const { data: conversionRows, error: conversionError } = await this.supabase
      .from('unit_conversions')
      .select('product_id, unit_name, conversion_factor')
      .in('product_id', productIds)
      .returns<UnitConversionFactorRow[]>();
    if (conversionError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load unit conversions.', {
          cause: conversionError,
        }),
      );
    }
    const conversions = conversionRows ?? [];

    const impacts = new Map<string, ProductSaleImpact>();
    for (const item of saleItems) {
      const product = stockById.get(item.product_id);
      const factor = resolveConversionFactor(conversions, item.product_id, item.unit_name);
      const base = roundQuantity(toNumber(item.quantity) * factor);
      const impact = impacts.get(item.product_id) ?? {
        base: 0,
        originalStock: toNumber(product?.current_stock_base),
      };
      impact.base = roundQuantity(impact.base + base);
      impacts.set(item.product_id, impact);
    }

    const balanceDue = toNumber(current.balance_due);
    let customerOriginalBalance: number | null = null;

    // 1 (reverse of step 12): remove the outstanding balance from the customer.
    if (current.customer_id && balanceDue > 0) {
      const { data: customer, error: customerError } = await this.supabase
        .from('customers')
        .select('current_credit_balance')
        .eq('id', current.customer_id)
        .maybeSingle()
        .returns<{ readonly current_credit_balance: number } | null>();
      if (customerError) {
        return repositoryFail(
          new SupabaseServiceError('Failed to load the customer balance.', {
            cause: customerError,
          }),
        );
      }
      if (customer) {
        customerOriginalBalance = toNumber(customer.current_credit_balance);
        const newBalance = Math.max(
          0,
          roundMoney(customerOriginalBalance - balanceDue),
        );
        const { error } = await this.supabase
          .from('customers')
          .update({ current_credit_balance: newBalance })
          .eq('id', current.customer_id);
        if (error) {
          return repositoryFail(
            new SupabaseServiceError('Failed to reverse the customer balance.', {
              cause: error,
            }),
          );
        }
      }
    }

    // 2 (reverse of step 11): negative INCOME entry against the same reference.
    let financeInserted = false;
    const amountPaid = toNumber(current.amount_paid);
    if (amountPaid > 0) {
      const financeResult = await this.createFinanceEntry({
        amount: -amountPaid,
        accountName: accountNameFor(current.payment_method),
        description: `Reversal for cancelled sale ${current.invoice_number}`,
        referenceId: id,
        staffId: cancelledByStaffId ?? null,
      });
      if (financeResult.error) {
        await this.rollbackCancelledSale(
          id,
          current.customer_id,
          customerOriginalBalance,
          impacts,
          false,
          false,
          false,
        );
        return financeResult;
      }
      financeInserted = true;
    }

    // 3 (reverse of step 10): RETURN movement rows preserving the audit trail.
    let movementsInserted = false;
    const movementRows: MovementInsert[] = [...impacts.entries()].map(
      ([productId, impact]) => ({
        product_id: productId,
        type: 'RETURN',
        quantity_delta_base: impact.base,
        unit_cost_base: null,
        reference_type: 'sale',
        reference_id: id,
        created_by_staff_id: cancelledByStaffId ?? null,
      }),
    );
    if (movementRows.length > 0) {
      const { error } = await this.supabase
        .from('inventory_movements')
        .insert(movementRows);
      if (error) {
        await this.rollbackCancelledSale(
          id,
          current.customer_id,
          customerOriginalBalance,
          impacts,
          financeInserted,
          false,
          false,
        );
        return repositoryFail(
          new SupabaseServiceError('Failed to record the return movement.', {
            cause: error,
          }),
        );
      }
      movementsInserted = true;
    }

    // 4 (reverse of step 9): put the sold stock back on the shelves.
    let stockRestored = false;
    for (const [productId, impact] of impacts.entries()) {
      const product = stockById.get(productId);
      if (!product) {
        continue;
      }
      const next = roundQuantity(toNumber(product.current_stock_base) + impact.base);
      const { error } = await this.supabase
        .from('products')
        .update({ current_stock_base: next })
        .eq('id', productId);
      if (error) {
        await this.rollbackCancelledSale(
          id,
          current.customer_id,
          customerOriginalBalance,
          impacts,
          financeInserted,
          movementsInserted,
          stockRestored,
        );
        return repositoryFail(
          new SupabaseServiceError('Failed to restore product stock.', {
            cause: error,
          }),
        );
      }
    }
    stockRestored = true;

    // 5 (reverse of step 7): mark the sale cancelled — never delete it.
    const { data: cancelledRow, error: statusError } = await this.supabase
      .from('sales')
      .update({ status: 'CANCELLED' })
      .eq('id', id)
      .select('*')
      .single()
      .returns<SaleRecord | null>();
    if (statusError || !cancelledRow) {
      await this.rollbackCancelledSale(
        id,
        current.customer_id,
        customerOriginalBalance,
        impacts,
        financeInserted,
        movementsInserted,
        stockRestored,
      );
      return repositoryFail(
        new SupabaseServiceError('Failed to cancel the sale.', { cause: statusError }),
      );
    }

    return repositoryOk(cancelledRow);
  }
}
