'use server';

import { SupplierRepository, type SupplierRecord } from '@/lib/repositories';
import {
  SUPPLIER_PAYMENT_TERM_OPTIONS,
  SUPPLIER_STATUS_OPTIONS,
  toPaymentTermsView,
  toSupplierListItem,
  toSupplierSummaryStatsView,
  toSupplierView,
  type SupplierListItem,
  type SupplierPaymentTermsView,
  type SupplierStatusView,
  type SupplierSummaryStatsView,
  type SupplierView,
} from '@/lib/suppliers-view';
import { createClient } from '@/lib/supabase/server';
import { toPaginatedResult } from '@/lib/utils/pagination';
import type { PaginatedResult } from '@/lib/responses';
import { fail, ok, type ServiceResult } from '@/lib/responses';
import { ValidationError, toAppError } from '@/lib/errors/app-error';
import { isEmail, isNonEmptyString, isOneOf, isUuid } from '@/lib/validators';

/**
 * Server Actions for Phase 17 — Suppliers.
 *
 * Client pages and forms import these instead of talking to Supabase directly.
 * Input is validated here (never trust the browser) before any database write,
 * and every call returns a `ServiceResult` so the UI can render consistent
 * success/error feedback. All queries go through the repository layer, which
 * respects RLS and never exposes the service-role key.
 */

const SUPPLIER_SORT_OPTIONS = ['name-asc', 'purchased-desc', 'payable-desc', 'recent'] as const;

export interface SupplierFormInput {
  readonly companyName: string;
  readonly contactPerson: string;
  readonly phone: string;
  readonly email: string;
  readonly address: string;
  readonly categoriesSupplied: string[];
  readonly paymentTerms: SupplierPaymentTermsView;
  readonly bankDetails: {
    readonly bankName: string;
    readonly accountName: string;
    readonly accountNumber: string;
  };
  readonly notes: string;
}

export interface SupplierListQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly search?: string;
  readonly paymentTerms?: string;
  readonly status?: string;
  readonly sortBy?: string;
}

type ServiceClient = Awaited<ReturnType<typeof createClient>>;

function repositories(client: ServiceClient) {
  return {
    suppliers: new SupplierRepository(client),
  };
}

function requireUuid(value: string, field: string): void {
  if (!isUuid(value)) {
    throw new ValidationError(`"${field}" is not a valid id.`);
  }
}

function toPaymentTermsCode(view: SupplierPaymentTermsView): '14_DAYS_NET' | '30_DAYS_NET' | 'CASH_ON_DELIVERY' | 'ADVANCE_DEPOSIT' {
  switch (view) {
    case '14 Days Net':
      return '14_DAYS_NET';
    case 'Cash on Delivery':
      return 'CASH_ON_DELIVERY';
    case 'Advance Deposit':
      return 'ADVANCE_DEPOSIT';
    default:
      return '30_DAYS_NET';
  }
}

function validateSupplierInput(input: SupplierFormInput): void {
  if (!isNonEmptyString(input.companyName) || input.companyName.trim().length === 0) {
    throw new ValidationError('"companyName" must be a non-empty string.');
  }
  if (input.companyName.trim().length > 200) {
    throw new ValidationError('"companyName" must be 200 characters or fewer.');
  }

  const contactPerson = input.contactPerson.trim();
  if (!isNonEmptyString(contactPerson)) {
    throw new ValidationError('"contactPerson" must be a non-empty string.');
  }
  if (contactPerson.length > 160) {
    throw new ValidationError('"contactPerson" must be 160 characters or fewer.');
  }

  const phone = input.phone.trim();
  if (!isNonEmptyString(phone)) {
    throw new ValidationError('"phone" must be a non-empty string.');
  }
  if (phone.length > 20) {
    throw new ValidationError('"phone" must be 20 characters or fewer.');
  }

  const email = input.email.trim();
  if (email && !isEmail(email)) {
    throw new ValidationError('"email" must be a valid email address.');
  }

  if (input.address && input.address.trim().length > 500) {
    throw new ValidationError('"address" must be 500 characters or fewer.');
  }

  if (!isOneOf(input.paymentTerms, SUPPLIER_PAYMENT_TERM_OPTIONS)) {
    throw new ValidationError('"paymentTerms" must be one of the supported payment terms.');
  }

  if (!Array.isArray(input.categoriesSupplied)) {
    throw new ValidationError('"categoriesSupplied" must be an array.');
  }
  if (input.categoriesSupplied.length > 20) {
    throw new ValidationError('"categoriesSupplied" must have at most 20 categories.');
  }
  for (const category of input.categoriesSupplied) {
    if (!isNonEmptyString(category) || category.trim().length === 0) {
      throw new ValidationError('Every entry in "categoriesSupplied" must be a non-empty string.');
    }
  }

  const { bankName, accountName, accountNumber } = input.bankDetails ?? {};
  if (bankName && bankName.trim().length > 120) {
    throw new ValidationError('"bankName" must be 120 characters or fewer.');
  }
  if (accountName && accountName.trim().length > 160) {
    throw new ValidationError('"accountName" must be 160 characters or fewer.');
  }
  if (accountNumber && accountNumber.trim().length > 30) {
    throw new ValidationError('"accountNumber" must be 30 characters or fewer.');
  }

  if (input.notes && input.notes.trim().length > 2000) {
    throw new ValidationError('"notes" must be 2000 characters or fewer.');
  }
}

function toSupplierFormPayload(input: SupplierFormInput) {
  return {
    company_name: input.companyName.trim(),
    contact_person: input.contactPerson.trim(),
    phone: input.phone.trim(),
    email: input.email.trim() || null,
    address: input.address.trim() || null,
    categories_supplied: input.categoriesSupplied.map((category) => category.trim()),
    payment_terms: toPaymentTermsCode(input.paymentTerms),
    bank_name: input.bankDetails?.bankName?.trim() || null,
    account_name: input.bankDetails?.accountName?.trim() || null,
    account_number: input.bankDetails?.accountNumber?.trim() || null,
    notes: input.notes.trim() || null,
  };
}

export async function getSuppliersList(
  query: SupplierListQuery,
): Promise<ServiceResult<PaginatedResult<SupplierListItem>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = Math.min(Number(query.pageSize ?? '') || 20, 100);

    let status: SupplierStatusView | undefined;
    if (query.status) {
      if (!isOneOf(query.status, SUPPLIER_STATUS_OPTIONS)) {
        return fail(new ValidationError('Unknown supplier status filter.'));
      }
      status = query.status;
    }

    let paymentTerms: SupplierPaymentTermsView | undefined;
    if (query.paymentTerms) {
      if (!isOneOf(query.paymentTerms, SUPPLIER_PAYMENT_TERM_OPTIONS)) {
        return fail(new ValidationError('Unknown payment terms filter.'));
      }
      paymentTerms = query.paymentTerms;
    }

    let sortBy: (typeof SUPPLIER_SORT_OPTIONS)[number] | undefined;
    if (query.sortBy) {
      if (!isOneOf(query.sortBy, SUPPLIER_SORT_OPTIONS)) {
        return fail(new ValidationError('Unknown sort option.'));
      }
      sortBy = query.sortBy;
    }

    const client = await createClient();
    const { suppliers } = repositories(client);
    const result = await suppliers.search({
      page,
      pageSize,
      search: query.search || undefined,
      paymentTerms: paymentTerms ? toPaymentTermsCode(paymentTerms) : undefined,
      status,
      sortBy,
    });

    if (result.error) {
      return fail(result.error);
    }
    const items = result.data.items.map(toSupplierListItem);
    return ok(toPaginatedResult(items, result.data.total, page, pageSize));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getSupplierSummaryStats(): Promise<ServiceResult<SupplierSummaryStatsView>> {
  try {
    const client = await createClient();
    const { suppliers } = repositories(client);
    const result = await suppliers.getSummaryStats();
    return result.error ? fail(result.error) : ok(toSupplierSummaryStatsView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getSupplierDetail(id: string): Promise<ServiceResult<SupplierView>> {
  try {
    requireUuid(id, 'id');
    const client = await createClient();
    const { suppliers } = repositories(client);
    const result = await suppliers.getSupplierDetail(id);
    return result.error ? fail(result.error) : ok(toSupplierView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function createSupplier(input: SupplierFormInput): Promise<ServiceResult<SupplierRecord>> {
  try {
    validateSupplierInput(input);
    const client = await createClient();
    const { suppliers } = repositories(client);
    const result = await suppliers.create(toSupplierFormPayload(input));
    return result.error ? fail(result.error) : ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function updateSupplier(
  id: string,
  input: SupplierFormInput,
): Promise<ServiceResult<SupplierRecord>> {
  try {
    requireUuid(id, 'id');
    validateSupplierInput(input);
    const client = await createClient();
    const { suppliers } = repositories(client);
    const result = await suppliers.update(id, toSupplierFormPayload(input));
    return result.error ? fail(result.error) : ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function deleteSupplier(id: string): Promise<ServiceResult<null>> {
  try {
    requireUuid(id, 'id');
    const client = await createClient();
    const { suppliers } = repositories(client);
    const result = await suppliers.delete(id);
    return result.error ? fail(result.error) : ok(null);
  } catch (error) {
    return fail(toAppError(error));
  }
}
