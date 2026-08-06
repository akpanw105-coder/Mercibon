import type {
  CashbookEntryRow,
  CashbookSearchResult,
  CashFlowResult,
  CashFlowRow,
  DailySummaryRow,
  FinanceRecord,
  FinanceSortOption,
  FinanceSummaryStats,
  LedgerEntryRow,
  MonthlySummaryRow,
  PayableRow,
  PaymentMethodBreakdownResult,
  PaymentMethodBreakdownRow,
  ProfitLossRow,
  ReceivableRow,
  SummaryPoint,
  SummaryTotals,
  TopExpenseCategoryRow,
  YearlySummaryRow,
} from '@/lib/repositories';
import { formatDate, formatDateTime } from '@/lib/utils/dates';

/**
 * Client-safe display views for the Finance module.
 *
 * The typed repositories are server-only, so the server actions map raw rows
 * into these plain, serializable shapes. Finance pages and components import
 * the types (and helpers) from here without pulling server code into the
 * browser bundle. Field names follow the camelCase conventions the existing UI
 * already renders, and money values are passed through as numbers so the UI
 * owns currency formatting.
 */

export type FinanceEntryTypeView = 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'DEBT_PAYMENT';

export type FinanceSortOptionView = FinanceSortOption;

/** Payment-account buckets derived from `account_name`. */
export type PaymentMethodView = 'Cash' | 'Bank Transfer' | 'Other';

/** The stable expense categories used across the Finance UI. */
export type ExpenseCategoryView =
  | 'Transportation'
  | 'Fuel'
  | 'Loading & Offloading'
  | 'Shop Rent'
  | 'Staff Salary'
  | 'Staff Welfare'
  | 'Electricity'
  | 'Internet'
  | 'Packaging Materials'
  | 'Shop Maintenance'
  | 'Equipment Repairs'
  | 'Security'
  | 'Miscellaneous';

export interface FinanceEntryView {
  readonly id: string;
  readonly entryType: FinanceEntryTypeView;
  readonly entryTypeLabel: string;
  readonly amount: number;
  readonly signedAmount: number;
  readonly accountName: string;
  readonly paymentMethod: PaymentMethodView;
  readonly category: ExpenseCategoryView;
  readonly description: string | null;
  readonly transactionDate: string;
  readonly dateLabel: string;
  readonly referenceType: string | null;
  readonly referenceId: string | null;
  readonly loggedByStaffId: string | null;
  readonly createdAt: string;
  readonly dateTimeLabel: string;
}

export interface LedgerEntryView extends FinanceEntryView {
  readonly runningBalance: number;
}

export interface CashbookEntryView extends FinanceEntryView {
  readonly runningBalance: number;
}

/** The cashbook: cash-account entries plus the opening and closing position. */
export interface CashbookView {
  readonly items: CashbookEntryView[];
  readonly total: number;
  readonly openingBalance: number;
  readonly closingBalance: number;
}

export interface FinanceSummaryView extends FinanceSummaryStats {}

export interface CashFlowView extends CashFlowResult {}

export interface ProfitLossView extends ProfitLossRow {}

export interface ReceivableView extends ReceivableRow {}

export interface PayableView extends PayableRow {}

export interface DailySummaryView extends DailySummaryRow {}

export interface MonthlySummaryView extends MonthlySummaryRow {}

export interface YearlySummaryView extends YearlySummaryRow {}

export interface TopExpenseCategoryView extends TopExpenseCategoryRow {}

export interface PaymentMethodBreakdownView extends PaymentMethodBreakdownResult {}

/**
 * A bank-account card model for the Bank views. The ledger has no dedicated
 * bank-accounts table, so the UI builds these from the consolidated bank
 * balance plus the bank-account finance entries; `accountNumberMasked` is
 * `null` because the ledger does not store account numbers.
 */
export interface BankAccountView {
  readonly id: string;
  readonly bankName: string;
  readonly accountType: string;
  readonly accountNumberMasked: string | null;
  readonly accountName: string;
  readonly balance: number;
  readonly isDefault: boolean;
}

export interface FinanceExportKind {
  readonly label: string;
  readonly kind: 'entries' | 'ledger' | 'cashbook' | 'profit-loss' | 'receivables' | 'payables';
}

export const FINANCE_ENTRY_TYPES: readonly FinanceEntryTypeView[] = [
  'INCOME',
  'EXPENSE',
  'TRANSFER',
  'DEBT_PAYMENT',
] as const;

export const FINANCE_SORT_OPTIONS: readonly FinanceSortOptionView[] = [
  'recent',
  'amount-desc',
  'amount-asc',
  'date-desc',
  'date-asc',
] as const;

export const PAYMENT_METHOD_OPTIONS: readonly PaymentMethodView[] = [
  'Cash',
  'Bank Transfer',
  'Other',
] as const;

export const DATE_RANGE_OPTIONS = [
  'today',
  'this-week',
  'this-month',
  'this-quarter',
  'this-year',
  'all',
] as const;

export type DateRangeOption = (typeof DATE_RANGE_OPTIONS)[number];

export const FINANCE_EXPORT_KINDS: readonly FinanceExportKind[] = [
  { label: 'Entries', kind: 'entries' },
  { label: 'Ledger', kind: 'ledger' },
  { label: 'Cashbook', kind: 'cashbook' },
  { label: 'Profit & Loss', kind: 'profit-loss' },
  { label: 'Receivables', kind: 'receivables' },
  { label: 'Payables', kind: 'payables' },
] as const;

export const EXPENSE_CATEGORIES: readonly ExpenseCategoryView[] = [
  'Transportation',
  'Fuel',
  'Loading & Offloading',
  'Shop Rent',
  'Staff Salary',
  'Staff Welfare',
  'Electricity',
  'Internet',
  'Packaging Materials',
  'Shop Maintenance',
  'Equipment Repairs',
  'Security',
  'Miscellaneous',
] as const;

/**
 * Expense category keyword rules, ordered by precedence. Mirrors the server-side
 * classifier so the client UI can bucket expense entries for category filters
 * and badges without needing a backend round-trip per row.
 */
const EXPENSE_CATEGORY_RULES: ReadonlyArray<{
  readonly category: ExpenseCategoryView;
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

/** Buckets a free-text expense description into a stable category. */
export function classifyExpenseCategory(description: string | null): ExpenseCategoryView {
  const text = (description ?? '').toLowerCase();
  if (!text) {
    return 'Miscellaneous';
  }
  for (const rule of EXPENSE_CATEGORY_RULES) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      return rule.category;
    }
  }
  return 'Miscellaneous';
}

/** Maps a stored finance entry-type code onto the UI badge label. */
export function toFinanceEntryTypeLabel(type: FinanceEntryTypeView): string {
  switch (type) {
    case 'INCOME':
      return 'Income';
    case 'EXPENSE':
      return 'Expense';
    case 'TRANSFER':
      return 'Transfer';
    case 'DEBT_PAYMENT':
      return 'Debt Payment';
    default:
      return 'Income';
  }
}

/** Maps a payment-account bucket onto its display label. */
export function toPaymentMethodLabel(method: PaymentMethodView): string {
  switch (method) {
    case 'Cash':
      return 'Cash';
    case 'Bank Transfer':
      return 'Bank Transfer';
    case 'Other':
      return 'Other';
    default:
      return 'Other';
  }
}

/** Maps a finance sort option onto its filter-label. */
export function toFinanceSortLabel(option: FinanceSortOptionView): string {
  switch (option) {
    case 'recent':
      return 'Most recent';
    case 'amount-desc':
      return 'Amount: high to low';
    case 'amount-asc':
      return 'Amount: low to high';
    case 'date-desc':
      return 'Date: newest first';
    case 'date-asc':
      return 'Date: oldest first';
    default:
      return 'Most recent';
  }
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toDisplayDate(value: string | null | undefined, fallback = '—'): string {
  if (!value) {
    return fallback;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }
  return formatDate(date);
}

function toDisplayDateTime(value: string, fallback = '—'): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }
  return formatDateTime(date);
}

/**
 * Net cash effect of an entry: INCOME / DEBT_PAYMENT increase the balance,
 * EXPENSE / TRANSFER decrease it (reversals are stored as negative amounts and
 * flow through the same convention). Mirrors the repository's sign rule so the
 * client view stays consistent without importing server code.
 */
function signedAmountOf(entry: Pick<FinanceEntryView, 'entryType' | 'amount'>): number {
  const amount = toNumber(entry.amount);
  if (entry.entryType === 'INCOME' || entry.entryType === 'DEBT_PAYMENT') {
    return amount;
  }
  return -amount;
}

function toPaymentMethod(accountName: string): PaymentMethodView {
  const normalized = (accountName ?? '').trim().toLowerCase();
  if (normalized === 'cash') {
    return 'Cash';
  }
  if (normalized === 'bank' || normalized.includes('bank') || normalized.includes('account')) {
    return 'Bank Transfer';
  }
  return 'Other';
}

function toEntryView(entry: FinanceRecord): FinanceEntryView {
  const entryType = entry.entry_type as FinanceEntryTypeView;
  const amount = toNumber(entry.amount);
  return {
    id: entry.id,
    entryType,
    entryTypeLabel: toFinanceEntryTypeLabel(entryType),
    amount,
    signedAmount: signedAmountOf({ entryType, amount }),
    accountName: entry.account_name,
    paymentMethod: toPaymentMethod(entry.account_name),
    category: classifyExpenseCategory(entry.description),
    description: entry.description ?? null,
    transactionDate: entry.transaction_date,
    dateLabel: toDisplayDate(entry.transaction_date),
    referenceType: entry.reference_type ?? null,
    referenceId: entry.reference_id ?? null,
    loggedByStaffId: entry.logged_by_staff_id ?? null,
    createdAt: entry.created_at,
    dateTimeLabel: toDisplayDateTime(entry.created_at),
  };
}

/** Maps a raw finance entry row into the client-safe entry view. */
export function toFinanceEntryView(entry: FinanceRecord): FinanceEntryView {
  return toEntryView(entry);
}

/** Maps a ledger row (with its all-time running balance) into the view. */
export function toLedgerEntryView(row: LedgerEntryRow): LedgerEntryView {
  return { ...toEntryView(row), runningBalance: toNumber(row.runningBalance) };
}

/** Maps a cashbook row (with its cash running balance) into the view. */
export function toCashbookEntryView(row: CashbookEntryRow): CashbookEntryView {
  return { ...toEntryView(row), runningBalance: toNumber(row.runningBalance) };
}

/** Maps the repository's cashbook result into the client-safe cashbook view. */
export function toCashbookView(result: CashbookSearchResult): CashbookView {
  return {
    items: result.items.map(toCashbookEntryView),
    total: result.total,
    openingBalance: toNumber(result.openingBalance),
    closingBalance: toNumber(result.closingBalance),
  };
}

/** Maps the repository's summary stats into the dashboard card values. */
export function toFinanceSummaryView(stats: FinanceSummaryStats): FinanceSummaryView {
  return { ...stats };
}

/** Maps a cash-flow series bucket into the chart-friendly view. */
export function toCashFlowView(result: CashFlowResult): CashFlowView {
  return { ...result };
}

/** Maps a cash-flow series bucket into the chart-friendly view. */
export function toCashFlowRowView(row: CashFlowRow): CashFlowRow {
  return { ...row };
}

/** Maps a profit & loss row into the client-safe statement view. */
export function toProfitLossView(row: ProfitLossRow): ProfitLossView {
  return { ...row };
}

/** Maps a receivable row into the client-safe debts view. */
export function toReceivableView(row: ReceivableRow): ReceivableView {
  return { ...row };
}

/** Maps a payable row into the client-safe debts view. */
export function toPayableView(row: PayableRow): PayableView {
  return { ...row };
}

function toSummaryPoint(point: SummaryPoint): SummaryPoint {
  return { ...point };
}

function toTotals(totals: SummaryTotals): SummaryTotals {
  return { ...totals };
}

/** Maps the repository's daily series into the client-safe view. */
export function toDailySummaryView(row: DailySummaryRow): DailySummaryView {
  return {
    days: row.days,
    points: row.points.map(toSummaryPoint),
    totals: toTotals(row.totals),
  };
}

/** Maps the repository's monthly series into the client-safe view. */
export function toMonthlySummaryView(row: MonthlySummaryRow): MonthlySummaryView {
  return {
    months: row.months,
    points: row.points.map(toSummaryPoint),
    totals: toTotals(row.totals),
  };
}

/** Maps the repository's yearly series into the client-safe view. */
export function toYearlySummaryView(row: YearlySummaryRow): YearlySummaryView {
  return {
    years: row.years,
    points: row.points.map(toSummaryPoint),
    totals: toTotals(row.totals),
  };
}

/** Maps an aggregated expense-category row into the chart-friendly view. */
export function toTopExpenseCategoryView(row: TopExpenseCategoryRow): TopExpenseCategoryView {
  return { ...row };
}

/** Maps a payment-method breakdown row into the chart-friendly view. */
export function toPaymentMethodBreakdownView(
  result: PaymentMethodBreakdownResult,
): PaymentMethodBreakdownView {
  return {
    totalIncome: result.totalIncome,
    totalExpenses: result.totalExpenses,
    net: result.net,
    methods: result.methods.map((method) => ({ ...method })),
  };
}

/** Maps a payment-method bucket row into the view. */
export function toPaymentMethodRowView(row: PaymentMethodBreakdownRow): PaymentMethodBreakdownRow {
  return { ...row };
}

/** Resolves a date-range preset into inclusive `fromDate`/`toDate` bounds. */
export function toDateRangeBounds(
  range: DateRangeOption,
): { fromDate?: string; toDate?: string } {
  if (range === 'all') {
    return {};
  }

  const now = new Date();
  const toDate = toDateKey(now);
  let fromDate: string | undefined;

  switch (range) {
    case 'today':
      fromDate = toDate;
      break;
    case 'this-week': {
      const day = now.getDay();
      const mondayOffset = day === 0 ? -6 : 1 - day;
      fromDate = toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset));
      break;
    }
    case 'this-month':
      fromDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      break;
    case 'this-quarter': {
      const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
      fromDate = `${now.getFullYear()}-${String(quarterStartMonth + 1).padStart(2, '0')}-01`;
      break;
    }
    case 'this-year':
      fromDate = `${now.getFullYear()}-01-01`;
      break;
  }

  return { fromDate, toDate };
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}
