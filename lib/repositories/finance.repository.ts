import { Repository, type RepositoryRecord } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import { NotFoundError, SupabaseServiceError } from '@/lib/errors/app-error';
import type { CustomerType } from './customers.repository';
import type { SupplierPaymentTerms } from './suppliers.repository';
import type { Database } from '@/types/database';

type FinanceEntryType = Database['public']['Enums']['finance_entry_type'];

/**
 * Finance / ledger repository (Module 7A — Finance Backend).
 *
 * A read-only lens over the `finance` table through the typed (RLS-aware)
 * Supabase client. Every entry is a signed movement: `INCOME` and
 * `DEBT_PAYMENT` rows increase the running balance, `EXPENSE` and `TRANSFER`
 * rows decrease it (reversals are stored as negative amounts and flow through
 * the same sign convention). Receivables and payables are read from the
 * `customers` / `suppliers` balances and inventory valuation from `products`,
 * so the dashboard aggregates stay consistent with those modules. This module
 * never calls `create` / `update` / `delete` — those methods stay
 * `NotImplementedError` on the base class.
 */

export type FinanceSortOption =
  | 'recent'
  | 'amount-desc'
  | 'amount-asc'
  | 'date-desc'
  | 'date-asc';

export interface FinanceRecord extends RepositoryRecord {
  readonly entry_type: FinanceEntryType;
  readonly amount: number;
  readonly account_name: string;
  readonly description: string | null;
  readonly transaction_date: string;
  readonly reference_type: string | null;
  readonly reference_id: string | null;
  readonly logged_by_staff_id: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export type CreateFinanceInput = Omit<FinanceRecord, 'id' | 'created_at' | 'updated_at'>;
export type UpdateFinanceInput = Partial<
  Omit<FinanceRecord, 'id' | 'created_at' | 'updated_at'>
>;

export interface FinanceSearchParams {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
  readonly entryType?: FinanceEntryType | '';
  readonly accountName?: string;
  readonly referenceType?: string;
  readonly fromDate?: string;
  readonly toDate?: string;
  readonly sortBy?: FinanceSortOption;
}

export interface FinanceSearchResult {
  readonly items: FinanceRecord[];
  readonly total: number;
}

/** A ledger entry enriched with its all-time running balance. */
export interface LedgerEntryRow extends FinanceRecord {
  readonly runningBalance: number;
}

/** A cash-account entry enriched with its cash running balance. */
export interface CashbookEntryRow extends FinanceRecord {
  readonly runningBalance: number;
}

export interface CashbookSearchResult {
  readonly items: CashbookEntryRow[];
  readonly total: number;
  readonly openingBalance: number;
  readonly closingBalance: number;
}

/** Dashboard-style aggregate statistics over the finance ledger. */
export interface FinanceSummaryStats {
  readonly totalIncome: number;
  readonly totalExpenses: number;
  readonly netProfit: number;
  readonly cashBalance: number;
  readonly bankBalance: number;
  readonly todayIncome: number;
  readonly todayExpenses: number;
  readonly todayNet: number;
  readonly monthlyIncome: number;
  readonly monthlyExpenses: number;
  readonly monthlyNetProfit: number;
  readonly grossProfitMonth: number;
  readonly outstandingReceivables: number;
  readonly outstandingPayables: number;
  readonly totalInventoryValuation: number;
  readonly transportCostMonth: number;
  readonly fuelCostMonth: number;
  readonly dailySalesSummary: number;
  readonly dailyPurchasesSummary: number;
  readonly dailyExpensesSummary: number;
  readonly incomeCount: number;
  readonly expenseCount: number;
}

/** One customer carrying an outstanding credit balance. */
export interface ReceivableRow {
  readonly id: string;
  readonly name: string;
  readonly businessName: string | null;
  readonly phone: string | null;
  readonly customerType: CustomerType;
  readonly outstandingBalance: number;
  readonly creditLimit: number;
}

/** One supplier carrying an outstanding payable balance. */
export interface PayableRow {
  readonly id: string;
  readonly companyName: string;
  readonly contactPerson: string | null;
  readonly phone: string | null;
  readonly outstandingBalance: number;
  readonly paymentTerms: SupplierPaymentTerms;
}

export type CashFlowGroupBy = 'day' | 'month';

export interface CashFlowQuery {
  readonly fromDate?: string;
  readonly toDate?: string;
  readonly groupBy?: CashFlowGroupBy;
}

/** One bucket of a cash-flow series with a cumulative running balance. */
export interface CashFlowRow {
  readonly periodKey: string;
  readonly label: string;
  readonly inflows: number;
  readonly outflows: number;
  readonly net: number;
  readonly runningBalance: number;
}

export interface CashFlowResult {
  readonly rows: CashFlowRow[];
  readonly totalInflows: number;
  readonly totalOutflows: number;
  readonly netCashFlow: number;
  readonly closingBalance: number;
}

export interface ProfitLossQuery {
  readonly fromDate?: string;
  readonly toDate?: string;
}

/** A profit & loss statement derived from the signed finance ledger. */
export interface ProfitLossRow {
  readonly fromDate: string | null;
  readonly toDate: string | null;
  readonly salesRevenue: number;
  readonly otherIncome: number;
  readonly totalRevenue: number;
  readonly costOfGoodsSold: number;
  readonly grossProfit: number;
  readonly operatingExpenses: number;
  readonly operatingProfit: number;
  readonly netProfit: number;
}

/** One point of a revenue/expense series (daily, monthly or yearly). */
export interface SummaryPoint {
  readonly key: string;
  readonly label: string;
  readonly income: number;
  readonly expenses: number;
  readonly net: number;
}

export interface SummaryTotals {
  readonly income: number;
  readonly expenses: number;
  readonly net: number;
}

export interface DailySummaryRow {
  readonly days: number;
  readonly points: SummaryPoint[];
  readonly totals: SummaryTotals;
}

export interface MonthlySummaryRow {
  readonly months: number;
  readonly points: SummaryPoint[];
  readonly totals: SummaryTotals;
}

export interface YearlySummaryRow {
  readonly years: number;
  readonly points: SummaryPoint[];
  readonly totals: SummaryTotals;
}

export interface TopExpenseCategoryRow {
  readonly category: string;
  readonly amount: number;
  readonly percentage: number;
  readonly count: number;
}

export interface PaymentMethodBreakdownRow {
  readonly method: string;
  readonly income: number;
  readonly expenses: number;
  readonly net: number;
}

export interface PaymentMethodBreakdownResult {
  readonly totalIncome: number;
  readonly totalExpenses: number;
  readonly net: number;
  readonly methods: PaymentMethodBreakdownRow[];
}

/** Mutable accumulator for a payment-method bucket. */
interface MethodAcc {
  income: number;
  expenses: number;
}

/** Mutable accumulator for a period bucket. */
interface PeriodAcc {
  income: number;
  expenses: number;
}

/** Expense category keyword rules (ordered by precedence). */
const EXPENSE_CATEGORIES: ReadonlyArray<{
  readonly category: string;
  readonly keywords: readonly string[];
}> = [
  { category: 'Transportation', keywords: ['freight', 'transport', 'trailer', 'haul', 'delivery', 'logistic', 'shipping'] },
  { category: 'Fuel', keywords: ['fuel', 'diesel', 'petrol', 'gasoline', 'generator', 'van diesel'] },
  { category: 'Loading & Offloading', keywords: ['offload', 'loading', 'loader', 'labor', 'union'] },
  { category: 'Shop Rent', keywords: ['rent', 'lease'] },
  { category: 'Staff Salary', keywords: ['salary', 'payroll', 'wage'] },
  { category: 'Staff Welfare', keywords: ['welfare', 'lunch', 'refreshment', 'allowance', 'bonus', 'water'] },
  { category: 'Electricity', keywords: ['electricity', 'power', 'phed', 'meter', 'prepaid', 'token'] },
  { category: 'Internet', keywords: ['internet', 'broadband', 'wifi', 'data subscription', 'mtn', 'airtime'] },
  { category: 'Packaging Materials', keywords: ['packaging', 'bags', 'sack', 'twine', 'carton', 'strap'] },
  { category: 'Shop Maintenance', keywords: ['maintenance', 'roof', 'paint', 'renovation', 'repair shop'] },
  { category: 'Equipment Repairs', keywords: ['calibrat', 'equipment', 'scale', 'weighing', 'machine'] },
  { category: 'Security', keywords: ['security', 'guard', 'vigilante'] },
];

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return max;
  }
  return Math.min(Math.max(Math.trunc(value), min), max);
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

function toMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Net cash effect of an entry: INCOME / DEBT_PAYMENT increase the balance,
 * EXPENSE / TRANSFER decrease it. Reversals are stored as negative amounts and
 * flow through the same convention, so a cancelled expense adds back money.
 */
function signedAmount(
  entry: Pick<FinanceRecord, 'entry_type' | 'amount'>,
): number {
  const amount = toNumber(entry.amount);
  if (entry.entry_type === 'INCOME' || entry.entry_type === 'DEBT_PAYMENT') {
    return amount;
  }
  return -amount;
}

/** Money received from an entry (never negative). */
function inflowOf(entry: Pick<FinanceRecord, 'entry_type' | 'amount'>): number {
  return Math.max(0, signedAmount(entry));
}

/** Money paid out from an entry (never negative). */
function outflowOf(entry: Pick<FinanceRecord, 'entry_type' | 'amount'>): number {
  return Math.max(0, -signedAmount(entry));
}

function isCashAccount(accountName: string | null): boolean {
  return (accountName ?? '').trim().toLowerCase() === 'cash';
}

function accountBucket(accountName: string): string {
  const normalized = (accountName ?? '').trim().toLowerCase();
  if (normalized === 'cash') {
    return 'Cash';
  }
  if (normalized === 'bank' || normalized.includes('bank') || normalized.includes('account')) {
    return 'Bank Transfer';
  }
  return 'Other';
}

function sortFinance(
  a: FinanceRecord,
  b: FinanceRecord,
  sortBy: FinanceSortOption | undefined,
): number {
  switch (sortBy) {
    case 'amount-desc':
      return signedAmount(b) - signedAmount(a);
    case 'amount-asc':
      return signedAmount(a) - signedAmount(b);
    case 'date-asc':
      return `${a.transaction_date} ${a.created_at}`.localeCompare(
        `${b.transaction_date} ${b.created_at}`,
      );
    case 'date-desc':
      return `${b.transaction_date} ${b.created_at}`.localeCompare(
        `${a.transaction_date} ${a.created_at}`,
      );
    default:
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  }
}

/** Buckets a free-text expense description into a stable category. */
function classifyExpenseCategory(description: string | null): string {
  const text = (description ?? '').toLowerCase();
  if (!text) {
    return 'Miscellaneous';
  }
  for (const rule of EXPENSE_CATEGORIES) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      return rule.category;
    }
  }
  return 'Miscellaneous';
}

/**
 * Builds the id → cumulative-balance map for a set of entries that are already
 * sorted in ascending transaction order.
 */
function buildRunningBalances(
  entries: readonly FinanceRecord[],
): Map<string, number> {
  const balances = new Map<string, number>();
  let running = 0;
  for (const entry of entries) {
    running = roundMoney(running + signedAmount(entry));
    balances.set(entry.id, running);
  }
  return balances;
}

export class FinanceRepository extends Repository<
  FinanceRecord,
  CreateFinanceInput,
  UpdateFinanceInput
> {
  protected readonly tableName = 'finance';

  /** Loads the finance ledger in ascending transaction order (capped). */
  private async loadEntries(): Promise<RepositoryResultOk<FinanceRecord[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('finance')
      .select('*')
      .order('transaction_date', { ascending: true })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .limit(1000)
      .returns<FinanceRecord[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load finance entries.', { cause: error }),
      );
    }
    return repositoryOk(data ?? []);
  }

  getAll(): Promise<RepositoryResultOk<FinanceRecord[]> | RepositoryResultErr> {
    return this.search({ page: 1, pageSize: 1000 }).then((result) =>
      result.error ? result : repositoryOk(result.data.items),
    );
  }

  /** Filters, sorts and paginates the finance ledger. */
  async search(
    params: FinanceSearchParams,
  ): Promise<RepositoryResultOk<FinanceSearchResult> | RepositoryResultErr> {
    const { page, pageSize } = params;

    let query = this.supabase.from('finance').select('*');

    if (params.entryType) {
      query = query.eq('entry_type', params.entryType);
    }
    if (params.accountName) {
      query = query.eq('account_name', params.accountName);
    }
    if (params.referenceType) {
      query = query.eq('reference_type', params.referenceType);
    }
    if (params.fromDate) {
      query = query.gte('transaction_date', params.fromDate);
    }
    if (params.toDate) {
      query = query.lte('transaction_date', params.toDate);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .returns<FinanceRecord[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load finance entries.', { cause: error }),
      );
    }

    let rows = data ?? [];
    const term = params.search?.trim().toLowerCase();
    if (term) {
      const escaped = term.replace(/[%_\\]/g, (match) => `\\${match}`);
      rows = rows.filter((row) => {
        if (row.description?.toLowerCase().includes(escaped)) {
          return true;
        }
        if (row.account_name.toLowerCase().includes(escaped)) {
          return true;
        }
        if ((row.reference_type ?? '').toLowerCase().includes(escaped)) {
          return true;
        }
        return (row.reference_id ?? '').toLowerCase().includes(escaped);
      });
    }

    const sorted = [...rows].sort((a, b) => sortFinance(a, b, params.sortBy));
    const from = Math.max(0, (page - 1) * pageSize);
    const to = from + pageSize;

    return repositoryOk({
      items: sorted.slice(from, to),
      total: sorted.length,
    });
  }

  /** Returns a single finance entry by primary key. */
  async getById(
    id: string,
  ): Promise<RepositoryResultOk<FinanceRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('finance')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .returns<FinanceRecord | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the finance entry.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Finance entry not found.'));
    }
    return repositoryOk(data);
  }

  /** Only INCOME entries, filtered / sorted / paginated like `search`. */
  getIncomeEntries(
    params: Omit<FinanceSearchParams, 'entryType'>,
  ): Promise<RepositoryResultOk<FinanceSearchResult> | RepositoryResultErr> {
    return this.search({ ...params, entryType: 'INCOME' });
  }

  /** Only EXPENSE entries, filtered / sorted / paginated like `search`. */
  getExpenseEntries(
    params: Omit<FinanceSearchParams, 'entryType'>,
  ): Promise<RepositoryResultOk<FinanceSearchResult> | RepositoryResultErr> {
    return this.search({ ...params, entryType: 'EXPENSE' });
  }

  /** The recent ledger, newest first, each row carrying its running balance. */
  async getLedger(
    limit = 50,
  ): Promise<RepositoryResultOk<LedgerEntryRow[]> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }
    const balances = buildRunningBalances(loaded.data);
    const rows: LedgerEntryRow[] = [...loaded.data]
      .sort((a, b) => sortFinance(a, b, 'recent'))
      .slice(0, clamp(limit, 1, 500))
      .map((entry) => ({ ...entry, runningBalance: balances.get(entry.id) ?? 0 }));
    return repositoryOk(rows);
  }

  /**
   * The cashbook: only cash-account entries, newest first, each row carrying
   * its running cash balance, plus the opening balance (before the newest
   * shown transaction) and the closing cash position.
   */
  async getCashbook(
    params: Omit<FinanceSearchParams, 'accountName'>,
  ): Promise<RepositoryResultOk<CashbookSearchResult> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }

    const cashEntries = loaded.data.filter((entry) => isCashAccount(entry.account_name));
    const balances = buildRunningBalances(cashEntries);
    const totalCash = cashEntries.reduce(
      (sum, entry) => sum + signedAmount(entry),
      0,
    );

    const { items, total } = await this.search({
      ...params,
      accountName: 'Cash',
    }).then((result) =>
      result.error ? { items: [], total: 0 } : result.data,
    );

    const rows: CashbookEntryRow[] = items.map((entry) => ({
      ...entry,
      runningBalance: balances.get(entry.id) ?? 0,
    }));

    const first = rows[0];
    const openingBalance = first
      ? roundMoney((balances.get(first.id) ?? 0) - signedAmount(first))
      : 0;

    return repositoryOk({
      items: rows,
      total,
      openingBalance,
      closingBalance: roundMoney(totalCash),
    });
  }

  /** Every customer with an outstanding credit balance, biggest debt first. */
  async getReceivables(
    limit = 100,
  ): Promise<RepositoryResultOk<ReceivableRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('customers')
      .select('id, name, business_name, phone, customer_type, current_credit_balance, credit_limit')
      .returns<
        Array<{
          readonly id: string;
          readonly name: string;
          readonly business_name: string | null;
          readonly phone: string | null;
          readonly customer_type: CustomerType;
          readonly current_credit_balance: number;
          readonly credit_limit: number;
        }>
      >();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load receivables.', { cause: error }),
      );
    }

    const rows = (data ?? [])
      .filter((customer) => toNumber(customer.current_credit_balance) > 0)
      .map((customer) => ({
        id: customer.id,
        name: customer.name,
        businessName: customer.business_name,
        phone: customer.phone,
        customerType: customer.customer_type,
        outstandingBalance: roundMoney(toNumber(customer.current_credit_balance)),
        creditLimit: roundMoney(toNumber(customer.credit_limit)),
      }))
      .sort((a, b) => b.outstandingBalance - a.outstandingBalance);

    return repositoryOk(rows.slice(0, clamp(limit, 1, 500)));
  }

  /** Every supplier with an outstanding payable balance, biggest debt first. */
  async getPayables(
    limit = 100,
  ): Promise<RepositoryResultOk<PayableRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('suppliers')
      .select('id, company_name, contact_person, phone, outstanding_balance, payment_terms')
      .returns<
        Array<{
          readonly id: string;
          readonly company_name: string;
          readonly contact_person: string | null;
          readonly phone: string | null;
          readonly outstanding_balance: number;
          readonly payment_terms: SupplierPaymentTerms;
        }>
      >();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load payables.', { cause: error }),
      );
    }

    const rows = (data ?? [])
      .filter((supplier) => toNumber(supplier.outstanding_balance) > 0)
      .map((supplier) => ({
        id: supplier.id,
        companyName: supplier.company_name,
        contactPerson: supplier.contact_person,
        phone: supplier.phone,
        outstandingBalance: roundMoney(toNumber(supplier.outstanding_balance)),
        paymentTerms: supplier.payment_terms,
      }))
      .sort((a, b) => b.outstandingBalance - a.outstandingBalance);

    return repositoryOk(rows.slice(0, clamp(limit, 1, 500)));
  }

  /** Dashboard-style aggregates over the finance ledger and balances. */
  async getSummaryStats(): Promise<RepositoryResultOk<FinanceSummaryStats> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }
    const entries = loaded.data;

    const todayIso = toDateKey(new Date());
    const monthPrefix = todayIso.slice(0, 7);

    let totalIncome = 0;
    let totalExpenses = 0;
    let cashBalance = 0;
    let bankBalance = 0;
    let todayIncome = 0;
    let todayExpenses = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;
    let monthlyProcurement = 0;
    let transportCostMonth = 0;
    let fuelCostMonth = 0;
    let dailySalesSummary = 0;
    let dailyPurchasesSummary = 0;
    let dailyExpensesSummary = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    for (const entry of entries) {
      const income = inflowOf(entry);
      const expense = outflowOf(entry);
      totalIncome += income;
      totalExpenses += expense;
      incomeCount += entry.entry_type === 'INCOME' || entry.entry_type === 'DEBT_PAYMENT' ? 1 : 0;
      expenseCount += entry.entry_type === 'EXPENSE' ? 1 : 0;

      if (isCashAccount(entry.account_name)) {
        cashBalance += signedAmount(entry);
      } else {
        bankBalance += signedAmount(entry);
      }

      const isToday = entry.transaction_date === todayIso;
      const isThisMonth = entry.transaction_date.startsWith(monthPrefix);
      if (isToday) {
        todayIncome += income;
        todayExpenses += expense;
      }
      if (isThisMonth) {
        monthlyIncome += income;
        monthlyExpenses += expense;
        if (entry.entry_type === 'EXPENSE' && entry.reference_type === 'purchase') {
          monthlyProcurement += expense;
        }
        const category = classifyExpenseCategory(entry.description);
        if (category === 'Transportation') {
          transportCostMonth += expense;
        } else if (category === 'Fuel') {
          fuelCostMonth += expense;
        }
      }
      if (isToday && entry.entry_type === 'INCOME' && entry.reference_type === 'sale') {
        dailySalesSummary += income;
      }
      if (isToday && entry.entry_type === 'EXPENSE' && entry.reference_type === 'purchase') {
        dailyPurchasesSummary += expense;
      }
      if (isToday && entry.entry_type === 'EXPENSE') {
        dailyExpensesSummary += expense;
      }
    }

    const customerTotal = await this.loadCustomerDebtTotal();
    if (customerTotal.error) {
      return customerTotal;
    }
    const supplierTotal = await this.loadSupplierPayableTotal();
    if (supplierTotal.error) {
      return supplierTotal;
    }
    const inventoryValuation = await this.loadInventoryValuation();
    if (inventoryValuation.error) {
      return inventoryValuation;
    }

    return repositoryOk({
      totalIncome: roundMoney(totalIncome),
      totalExpenses: roundMoney(totalExpenses),
      netProfit: roundMoney(totalIncome - totalExpenses),
      cashBalance: roundMoney(cashBalance),
      bankBalance: roundMoney(bankBalance),
      todayIncome: roundMoney(todayIncome),
      todayExpenses: roundMoney(todayExpenses),
      todayNet: roundMoney(todayIncome - todayExpenses),
      monthlyIncome: roundMoney(monthlyIncome),
      monthlyExpenses: roundMoney(monthlyExpenses),
      monthlyNetProfit: roundMoney(monthlyIncome - monthlyExpenses),
      grossProfitMonth: roundMoney(monthlyIncome - monthlyProcurement),
      outstandingReceivables: roundMoney(customerTotal.data),
      outstandingPayables: roundMoney(supplierTotal.data),
      totalInventoryValuation: roundMoney(inventoryValuation.data),
      transportCostMonth: roundMoney(transportCostMonth),
      fuelCostMonth: roundMoney(fuelCostMonth),
      dailySalesSummary: roundMoney(dailySalesSummary),
      dailyPurchasesSummary: roundMoney(dailyPurchasesSummary),
      dailyExpensesSummary: roundMoney(dailyExpensesSummary),
      incomeCount,
      expenseCount,
    });
  }

  private async loadCustomerDebtTotal(): Promise<RepositoryResultOk<number> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('customers')
      .select('current_credit_balance')
      .returns<Array<{ readonly current_credit_balance: number }>>();
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load customer balances.', { cause: error }),
      );
    }
    return repositoryOk(
      (data ?? []).reduce(
        (sum, customer) => sum + Math.max(0, toNumber(customer.current_credit_balance)),
        0,
      ),
    );
  }

  private async loadSupplierPayableTotal(): Promise<RepositoryResultOk<number> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('suppliers')
      .select('outstanding_balance')
      .returns<Array<{ readonly outstanding_balance: number }>>();
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load supplier balances.', { cause: error }),
      );
    }
    return repositoryOk(
      (data ?? []).reduce(
        (sum, supplier) => sum + Math.max(0, toNumber(supplier.outstanding_balance)),
        0,
      ),
    );
  }

  private async loadInventoryValuation(): Promise<RepositoryResultOk<number> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('products')
      .select('current_stock_base, cost_price_base')
      .returns<Array<{ readonly current_stock_base: number; readonly cost_price_base: number }>>();
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load inventory valuation.', { cause: error }),
      );
    }
    return repositoryOk(
      (data ?? []).reduce(
        (sum, product) =>
          sum + toNumber(product.current_stock_base) * toNumber(product.cost_price_base),
        0,
      ),
    );
  }

  /**
   * A cash-flow series over the requested range, bucketed by day or month,
   * with a cumulative running balance and period totals.
   */
  async getCashFlow(
    query: CashFlowQuery = {},
  ): Promise<RepositoryResultOk<CashFlowResult> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }

    const groupBy: CashFlowGroupBy = query.groupBy === 'day' ? 'day' : 'month';
    const fromDate = query.fromDate || undefined;
    const toDate = query.toDate || undefined;

    const inRange = loaded.data.filter(
      (entry) =>
        (!fromDate || entry.transaction_date >= fromDate) &&
        (!toDate || entry.transaction_date <= toDate),
    );

    const buckets = new Map<string, PeriodAcc>();
    let totalInflows = 0;
    let totalOutflows = 0;

    for (const entry of inRange) {
      const key =
        groupBy === 'day'
          ? entry.transaction_date
          : entry.transaction_date.slice(0, 7);
      const bucket = buckets.get(key) ?? { income: 0, expenses: 0 };
      const inflow = inflowOf(entry);
      const outflow = outflowOf(entry);
      bucket.income += inflow;
      bucket.expenses += outflow;
      buckets.set(key, bucket);
      totalInflows += inflow;
      totalOutflows += outflow;
    }

    const orderedKeys = [...buckets.keys()].sort();
    const rows: CashFlowRow[] = [];
    let running = 0;
    for (const key of orderedKeys) {
      const bucket = buckets.get(key);
      if (!bucket) {
        continue;
      }
      const net = roundMoney(bucket.income - bucket.expenses);
      running = roundMoney(running + net);
      rows.push({
        periodKey: key,
        label: groupBy === 'day' ? toDayLabel(key) : toMonthLabel(key),
        inflows: roundMoney(bucket.income),
        outflows: roundMoney(bucket.expenses),
        net,
        runningBalance: running,
      });
    }

    return repositoryOk({
      rows,
      totalInflows: roundMoney(totalInflows),
      totalOutflows: roundMoney(totalOutflows),
      netCashFlow: roundMoney(totalInflows - totalOutflows),
      closingBalance: roundMoney(running),
    });
  }

  /** A profit & loss statement derived from the signed finance ledger. */
  async getProfitLoss(
    query: ProfitLossQuery = {},
  ): Promise<RepositoryResultOk<ProfitLossRow> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }

    const fromDate = query.fromDate || undefined;
    const toDate = query.toDate || undefined;
    const inRange = loaded.data.filter(
      (entry) =>
        (!fromDate || entry.transaction_date >= fromDate) &&
        (!toDate || entry.transaction_date <= toDate),
    );

    let salesRevenue = 0;
    let otherIncome = 0;
    let costOfGoodsSold = 0;
    let operatingExpenses = 0;

    for (const entry of inRange) {
      if (entry.entry_type === 'INCOME') {
        if (entry.reference_type === 'sale') {
          salesRevenue += toNumber(entry.amount);
        } else {
          otherIncome += toNumber(entry.amount);
        }
      } else if (entry.entry_type === 'DEBT_PAYMENT') {
        otherIncome += toNumber(entry.amount);
      } else if (entry.entry_type === 'EXPENSE') {
        if (entry.reference_type === 'purchase') {
          costOfGoodsSold += toNumber(entry.amount);
        } else {
          operatingExpenses += toNumber(entry.amount);
        }
      }
    }

    const totalRevenue = salesRevenue + otherIncome;
    const grossProfit = totalRevenue - costOfGoodsSold;
    const operatingProfit = grossProfit - operatingExpenses;
    const netProfit = totalRevenue - costOfGoodsSold - operatingExpenses;

    return repositoryOk({
      fromDate: fromDate ?? null,
      toDate: toDate ?? null,
      salesRevenue: roundMoney(salesRevenue),
      otherIncome: roundMoney(otherIncome),
      totalRevenue: roundMoney(totalRevenue),
      costOfGoodsSold: roundMoney(costOfGoodsSold),
      grossProfit: roundMoney(grossProfit),
      operatingExpenses: roundMoney(operatingExpenses),
      operatingProfit: roundMoney(operatingProfit),
      netProfit: roundMoney(netProfit),
    });
  }

  /** Daily revenue/expense series over the trailing window. */
  async getDailySummary(
    days = 30,
  ): Promise<RepositoryResultOk<DailySummaryRow> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }
    const count = clamp(days, 1, 90);

    const buckets = new Map<string, PeriodAcc>();
    const now = new Date();
    for (let i = count - 1; i >= 0; i -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      buckets.set(toDateKey(date), { income: 0, expenses: 0 });
    }

    for (const entry of loaded.data) {
      const bucket = buckets.get(entry.transaction_date);
      if (bucket) {
        bucket.income += inflowOf(entry);
        bucket.expenses += outflowOf(entry);
      }
    }

    const points: SummaryPoint[] = [];
    let totalIncome = 0;
    let totalExpenses = 0;
    for (const [key, bucket] of buckets.entries()) {
      const income = roundMoney(bucket.income);
      const expenses = roundMoney(bucket.expenses);
      totalIncome += income;
      totalExpenses += expenses;
      points.push({ key, label: toDayLabel(key), income, expenses, net: roundMoney(income - expenses) });
    }

    return repositoryOk({
      days: count,
      points,
      totals: { income: roundMoney(totalIncome), expenses: roundMoney(totalExpenses), net: roundMoney(totalIncome - totalExpenses) },
    });
  }

  /** Monthly revenue/expense series over the trailing window. */
  async getMonthlySummary(
    months = 6,
  ): Promise<RepositoryResultOk<MonthlySummaryRow> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }
    const count = clamp(months, 1, 36);

    const buckets = new Map<string, PeriodAcc>();
    const now = new Date();
    for (let i = count - 1; i >= 0; i -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.set(toMonthKey(date), { income: 0, expenses: 0 });
    }

    for (const entry of loaded.data) {
      const bucket = buckets.get(entry.transaction_date.slice(0, 7));
      if (bucket) {
        bucket.income += inflowOf(entry);
        bucket.expenses += outflowOf(entry);
      }
    }

    const points: SummaryPoint[] = [];
    let totalIncome = 0;
    let totalExpenses = 0;
    for (const [key, bucket] of buckets.entries()) {
      const income = roundMoney(bucket.income);
      const expenses = roundMoney(bucket.expenses);
      totalIncome += income;
      totalExpenses += expenses;
      points.push({ key, label: toMonthLabel(key), income, expenses, net: roundMoney(income - expenses) });
    }

    return repositoryOk({
      months: count,
      points,
      totals: { income: roundMoney(totalIncome), expenses: roundMoney(totalExpenses), net: roundMoney(totalIncome - totalExpenses) },
    });
  }

  /** Yearly revenue/expense series over the trailing window. */
  async getYearlySummary(
    years = 5,
  ): Promise<RepositoryResultOk<YearlySummaryRow> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }
    const count = clamp(years, 1, 10);

    const buckets = new Map<string, PeriodAcc>();
    const currentYear = new Date().getFullYear();
    for (let year = currentYear - count + 1; year <= currentYear; year += 1) {
      buckets.set(String(year), { income: 0, expenses: 0 });
    }

    for (const entry of loaded.data) {
      const bucket = buckets.get(entry.transaction_date.slice(0, 4));
      if (bucket) {
        bucket.income += inflowOf(entry);
        bucket.expenses += outflowOf(entry);
      }
    }

    const points: SummaryPoint[] = [];
    let totalIncome = 0;
    let totalExpenses = 0;
    for (const [key, bucket] of buckets.entries()) {
      const income = roundMoney(bucket.income);
      const expenses = roundMoney(bucket.expenses);
      totalIncome += income;
      totalExpenses += expenses;
      points.push({ key, label: key, income, expenses, net: roundMoney(income - expenses) });
    }

    return repositoryOk({
      years: count,
      points,
      totals: { income: roundMoney(totalIncome), expenses: roundMoney(totalExpenses), net: roundMoney(totalIncome - totalExpenses) },
    });
  }

  /** Top expense categories by total spend, with share of expenses. */
  async getTopExpenseCategories(
    fromDate?: string,
    toDate?: string,
    limit = 8,
  ): Promise<RepositoryResultOk<TopExpenseCategoryRow[]> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }

    const inRange = loaded.data.filter(
      (entry) =>
        entry.entry_type === 'EXPENSE' &&
        (!fromDate || entry.transaction_date >= fromDate) &&
        (!toDate || entry.transaction_date <= toDate),
    );

    const totals = new Map<string, { amount: number; count: number }>();
    for (const entry of inRange) {
      const category = classifyExpenseCategory(entry.description);
      const bucket = totals.get(category) ?? { amount: 0, count: 0 };
      bucket.amount += toNumber(entry.amount);
      bucket.count += 1;
      totals.set(category, bucket);
    }

    const totalExpenseAmount = [...totals.values()].reduce(
      (sum, bucket) => sum + Math.max(0, bucket.amount),
      0,
    );

    const rows: TopExpenseCategoryRow[] = [...totals.entries()]
      .map(([category, bucket]) => ({
        category,
        amount: roundMoney(Math.max(0, bucket.amount)),
        percentage:
          totalExpenseAmount > 0
            ? roundMoney((Math.max(0, bucket.amount) / totalExpenseAmount) * 100)
            : 0,
        count: bucket.count,
      }))
      .sort((a, b) => b.amount - a.amount);

    return repositoryOk(rows.slice(0, clamp(limit, 1, 100)));
  }

  /** Income/expense/net split by payment account (Cash vs Bank vs Other). */
  async getPaymentMethodBreakdown(
    fromDate?: string,
    toDate?: string,
  ): Promise<RepositoryResultOk<PaymentMethodBreakdownResult> | RepositoryResultErr> {
    const loaded = await this.loadEntries();
    if (loaded.error) {
      return loaded;
    }

    const inRange = loaded.data.filter(
      (entry) =>
        (!fromDate || entry.transaction_date >= fromDate) &&
        (!toDate || entry.transaction_date <= toDate),
    );

    const buckets = new Map<string, MethodAcc>();
    let totalIncome = 0;
    let totalExpenses = 0;

    for (const entry of inRange) {
      const method = accountBucket(entry.account_name);
      const bucket = buckets.get(method) ?? { income: 0, expenses: 0 };
      const income = inflowOf(entry);
      const expense = outflowOf(entry);
      bucket.income += income;
      bucket.expenses += expense;
      buckets.set(method, bucket);
      totalIncome += income;
      totalExpenses += expense;
    }

    const methods: PaymentMethodBreakdownRow[] = [...buckets.entries()]
      .map(([method, bucket]) => ({
        method,
        income: roundMoney(bucket.income),
        expenses: roundMoney(bucket.expenses),
        net: roundMoney(bucket.income - bucket.expenses),
      }))
      .sort((a, b) => b.net - a.net);

    return repositoryOk({
      totalIncome: roundMoney(totalIncome),
      totalExpenses: roundMoney(totalExpenses),
      net: roundMoney(totalIncome - totalExpenses),
      methods,
    });
  }
}

/** Formats a `YYYY-MM-DD` key as a short day label (e.g. `05 Aug`). */
function toDayLabel(key: string): string {
  const [year, month, day] = key.split('-').map((part) => Number(part));
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

/** Formats a `YYYY-MM` key as a month label (e.g. `Aug 2026`). */
function toMonthLabel(key: string): string {
  const [year, month] = key.split('-').map((part) => Number(part));
  const date = new Date(year, (month ?? 1) - 1, 1);
  return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}
