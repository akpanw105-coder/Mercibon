'use server';

import { CustomerRepository, type CustomerRecord, type CustomerStatus } from '@/lib/repositories';
import {
  toCustomerListItem,
  toCustomerSummaryStatsView,
  toCustomerView,
  CUSTOMER_PAYMENT_OPTIONS,
  CUSTOMER_STATUS_OPTIONS,
  CUSTOMER_TYPE_OPTIONS,
  type CustomerListItem,
  type CustomerPaymentMethodView,
  type CustomerSummaryStatsView,
  type CustomerTypeView,
  type CustomerView,
} from '@/components/customers/customer-view';
import { createClient } from '@/lib/supabase/server';
import { toPaginatedResult } from '@/lib/utils/pagination';
import type { PaginatedResult } from '@/lib/responses';
import { fail, ok, type ServiceResult } from '@/lib/responses';
import { ValidationError, isAppError, toAppError } from '@/lib/errors/app-error';
import { isEmail, isNonNegativeNumber, isOneOf, isUuid } from '@/lib/validators';

/**
 * Server Actions for Phase 16 — Customers & Debtors.
 *
 * Client pages and forms import these instead of talking to Supabase directly.
 * Input is validated here (never trust the browser) before any database write,
 * and every call returns a `ServiceResult` so the UI can render consistent
 * success/error feedback. All queries go through the repository layer, which
 * respects RLS and never exposes the service-role key.
 */

const CUSTOMER_SORT_OPTIONS = ['name-asc', 'spent-desc', 'debt-desc', 'recent'] as const;

export interface CustomerFormInput {
  readonly name: string;
  readonly businessName: string;
  readonly phone: string;
  readonly email: string;
  readonly address: string;
  readonly customerType: CustomerTypeView;
  readonly creditLimit: number;
  readonly preferredPaymentMethod: CustomerPaymentMethodView;
  readonly notes: string;
}

export interface CustomerListQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly search?: string;
  readonly customerType?: string;
  readonly status?: string;
  readonly sortBy?: string;
}

export interface DebtPaymentInput {
  readonly amount: number;
  readonly method: string;
  readonly note: string;
}

type ServiceClient = Awaited<ReturnType<typeof createClient>>;

function repositories(client: ServiceClient) {
  return {
    customers: new CustomerRepository(client),
  };
}

function requireUuid(value: string, field: string): void {
  if (!isUuid(value)) {
    throw new ValidationError(`"${field}" is not a valid id.`);
  }
}

function validateCustomerInput(input: CustomerFormInput): void {
  if (!input.name || input.name.trim().length === 0) {
    throw new ValidationError('"name" must be a non-empty string.');
  }
  if (input.name.trim().length > 160) {
    throw new ValidationError('"name" must be 160 characters or fewer.');
  }
  if (input.businessName && input.businessName.trim().length > 200) {
    throw new ValidationError('"businessName" must be 200 characters or fewer.');
  }
  if (input.address && input.address.trim().length > 500) {
    throw new ValidationError('"address" must be 500 characters or fewer.');
  }
  if (input.notes && input.notes.trim().length > 2000) {
    throw new ValidationError('"notes" must be 2000 characters or fewer.');
  }

  const phone = input.phone.trim();
  if (!phone) {
    throw new ValidationError('"phone" must be a non-empty string.');
  }
  if (phone.length > 20) {
    throw new ValidationError('"phone" must be 20 characters or fewer.');
  }

  if (input.email.trim()) {
    if (!isEmail(input.email.trim())) {
      throw new ValidationError('"email" must be a valid email address.');
    }
  }

  if (!isOneOf(input.customerType, CUSTOMER_TYPE_OPTIONS)) {
    throw new ValidationError('"customerType" must be one of the supported customer types.');
  }
  if (!isOneOf(input.preferredPaymentMethod, CUSTOMER_PAYMENT_OPTIONS)) {
    throw new ValidationError('"preferredPaymentMethod" must be a supported payment channel.');
  }

  if (!isNonNegativeNumber(input.creditLimit)) {
    throw new ValidationError('"creditLimit" must be zero or a positive number.');
  }
}

function toCustomerTypeCode(view: CustomerTypeView): 'WALK_IN' | 'RETAIL' | 'WHOLESALE' | 'CREDIT' {
  switch (view) {
    case 'Walk-in Customer':
      return 'WALK_IN';
    case 'Wholesale Customer':
      return 'WHOLESALE';
    case 'Credit Customer':
      return 'CREDIT';
    default:
      return 'RETAIL';
  }
}

function toPaymentPreferenceCode(
  view: CustomerPaymentMethodView,
): 'CASH' | 'BANK_TRANSFER' | 'POS_CARD' | 'STORE_CREDIT' {
  switch (view) {
    case 'Bank Transfer':
      return 'BANK_TRANSFER';
    case 'POS Card':
      return 'POS_CARD';
    case 'Store Credit':
      return 'STORE_CREDIT';
    default:
      return 'CASH';
  }
}

function toCustomerFormPayload(input: CustomerFormInput) {
  return {
    name: input.name.trim(),
    business_name: input.businessName.trim() || null,
    phone: input.phone.trim(),
    email: input.email.trim() || null,
    address: input.address.trim() || null,
    customer_type: toCustomerTypeCode(input.customerType),
    credit_limit: input.creditLimit,
    preferred_payment_method: toPaymentPreferenceCode(input.preferredPaymentMethod),
    notes: input.notes.trim() || null,
  };
}

export async function getCustomersList(
  query: CustomerListQuery,
): Promise<ServiceResult<PaginatedResult<CustomerListItem>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = Math.min(Number(query.pageSize ?? '') || 20, 100);

    let status: CustomerStatus | undefined;
    if (query.status) {
      if (!isOneOf(query.status, CUSTOMER_STATUS_OPTIONS)) {
        return fail(new ValidationError('Unknown account status filter.'));
      }
      status = query.status;
    }

    let customerType: CustomerTypeView | undefined;
    if (query.customerType) {
      if (!isOneOf(query.customerType, CUSTOMER_TYPE_OPTIONS)) {
        return fail(new ValidationError('Unknown customer type filter.'));
      }
      customerType = query.customerType;
    }

    let sortBy: (typeof CUSTOMER_SORT_OPTIONS)[number] | undefined;
    if (query.sortBy) {
      if (!isOneOf(query.sortBy, CUSTOMER_SORT_OPTIONS)) {
        return fail(new ValidationError('Unknown sort option.'));
      }
      sortBy = query.sortBy;
    }

    const client = await createClient();
    const { customers } = repositories(client);
    const result = await customers.search({
      page,
      pageSize,
      search: query.search || undefined,
      customerType: customerType ? toCustomerTypeCode(customerType) : undefined,
      status,
      sortBy,
    });

    if (result.error) {
      return fail(result.error);
    }
    const items = result.data.items.map(toCustomerListItem);
    return ok(toPaginatedResult(items, result.data.total, page, pageSize));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getCustomerSummaryStats(): Promise<ServiceResult<CustomerSummaryStatsView>> {
  try {
    const client = await createClient();
    const { customers } = repositories(client);
    const result = await customers.getSummaryStats();
    return result.error ? fail(result.error) : ok(toCustomerSummaryStatsView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getCustomerDetail(id: string): Promise<ServiceResult<CustomerView>> {
  try {
    requireUuid(id, 'id');
    const client = await createClient();
    const { customers } = repositories(client);
    const result = await customers.getCustomerDetail(id);
    return result.error ? fail(result.error) : ok(toCustomerView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function createCustomer(input: CustomerFormInput): Promise<ServiceResult<CustomerRecord>> {
  try {
    validateCustomerInput(input);
    const client = await createClient();
    const { customers } = repositories(client);
    const result = await customers.create(toCustomerFormPayload(input));
    return result.error ? fail(result.error) : ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function updateCustomer(
  id: string,
  input: CustomerFormInput,
): Promise<ServiceResult<CustomerRecord>> {
  try {
    requireUuid(id, 'id');
    validateCustomerInput(input);
    const client = await createClient();
    const { customers } = repositories(client);
    const result = await customers.update(id, toCustomerFormPayload(input));
    return result.error ? fail(result.error) : ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function deleteCustomer(id: string): Promise<ServiceResult<null>> {
  try {
    requireUuid(id, 'id');
    const client = await createClient();
    const { customers } = repositories(client);
    const result = await customers.delete(id);
    return result.error ? fail(result.error) : ok(null);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function recordCustomerDebtPayment(
  customerId: string,
  input: DebtPaymentInput,
): Promise<ServiceResult<CustomerView>> {
  try {
    requireUuid(customerId, 'customerId');
    if (!isNonNegativeNumber(input.amount)) {
      return fail(new ValidationError('"amount" must be a positive number.'));
    }
    if (input.amount <= 0) {
      return fail(new ValidationError('"amount" must be greater than zero.'));
    }

    const client = await createClient();
    const { customers } = repositories(client);
    const result = await customers.recordDebtPayment(customerId, input.amount);
    if (result.error) {
      return fail(result.error);
    }
    const detail = await customers.getCustomerDetail(customerId);
    return detail.error ? fail(detail.error) : ok(toCustomerView(detail.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}
