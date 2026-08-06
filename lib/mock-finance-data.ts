export interface ExpenseRecord {
  id: string;
  expenseNumber: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'POS Card' | 'Cheque';
  paidBy: string;
  expenseDate: string;
  vendor?: string;
  receiptNumber?: string;
  notes?: string;
  status: 'Paid' | 'Pending' | 'Approved' | 'Rejected';
  hasAttachment?: boolean;
}

export type ExpenseCategory =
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

export interface CashbookTransaction {
  id: string;
  date: string;
  reference: string;
  type: 'IN' | 'OUT';
  category: string;
  description: string;
  amount: number;
  runningBalance: number;
  handledBy: string;
  paymentMethod: 'Cash' | 'Bank Transfer';
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumberMasked: string;
  accountType: 'Current Account' | 'Corporate Savings';
  balance: number;
  currency: string;
  isDefault: boolean;
}

export interface BankTransaction {
  id: string;
  date: string;
  bankName: string;
  reference: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
  description: string;
  amount: number;
  status: 'Completed' | 'Pending' | 'Failed';
  counterparty: string;
}

export interface ProfitLossStatement {
  period: string;
  revenue: {
    salesRevenue: number;
    wholesaleRevenue: number;
    otherIncome: number;
    totalRevenue: number;
  };
  costOfSales: {
    beginningInventory: number;
    purchases: number;
    freightAndInbound: number;
    endingInventory: number;
    costOfGoodsSold: number;
  };
  grossProfit: number;
  operatingExpenses: {
    transportation: number;
    fuel: number;
    loadingOffloading: number;
    rent: number;
    staffSalaries: number;
    staffWelfare: number;
    utilitiesElectricity: number;
    internet: number;
    packagingMaterials: number;
    maintenanceRepairs: number;
    security: number;
    miscellaneous: number;
    totalExpenses: number;
  };
  operatingProfit: number;
  netProfit: number;
}

export interface FinanceSummaryStats {
  cashAvailableInShop: number;
  totalBankBalance: number;
  todaysIncome: number;
  todaysExpenses: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  grossProfitMonth: number;
  netProfitMonth: number;
  outstandingCustomerDebts: number;
  outstandingSupplierPayables: number;
  totalInventoryValuation: number;
  transportCostMonth: number;
  fuelCostMonth: number;
  dailySalesSummary: number;
  dailyPurchasesSummary: number;
  dailyExpensesSummary: number;
}

export const mockFinanceSummary: FinanceSummaryStats = {
  cashAvailableInShop: 1845000,
  totalBankBalance: 14620000,
  todaysIncome: 2480000,
  todaysExpenses: 185000,
  monthlyIncome: 48500000,
  monthlyExpenses: 4320000,
  grossProfitMonth: 12450000,
  netProfitMonth: 8130000,
  outstandingCustomerDebts: 3450000,
  outstandingSupplierPayables: 4850000,
  totalInventoryValuation: 24800000,
  transportCostMonth: 680000,
  fuelCostMonth: 340000,
  dailySalesSummary: 2480000,
  dailyPurchasesSummary: 1250000,
  dailyExpensesSummary: 185000,
};

export const mockExpensesList: ExpenseRecord[] = [
  {
    id: 'exp-101',
    expenseNumber: 'EXP-2026-081',
    category: 'Transportation',
    description: 'Interstate trailer freight cost for Dangote Sugar shipment from Lagos to Calabar',
    amount: 250000,
    paymentMethod: 'Bank Transfer',
    paidBy: 'Mercy Edet John (MD)',
    expenseDate: '2026-08-01',
    vendor: 'Calabar Express Logistics',
    receiptNumber: 'RCP-LOG-9912',
    notes: 'Freight payment cleared for 500 bags order PO-2026-054',
    status: 'Paid',
    hasAttachment: true,
  },
  {
    id: 'exp-102',
    expenseNumber: 'EXP-2026-082',
    category: 'Fuel',
    description: 'Diesel fuel purchase (200 Litres) for shop heavy generator & delivery van',
    amount: 195000,
    paymentMethod: 'POS Card',
    paidBy: 'Bassey Okon (Store Mgr)',
    expenseDate: '2026-08-01',
    vendor: 'NIPCO Fuel Filling Station Calabar',
    receiptNumber: 'NIP-88210',
    notes: 'Generator refuel for continuous power during regional grid outage',
    status: 'Paid',
    hasAttachment: true,
  },
  {
    id: 'exp-103',
    expenseNumber: 'EXP-2026-083',
    category: 'Loading & Offloading',
    description: 'Offloading labor fee for 2 trailer trucks of BUA Flour at Central Depot',
    amount: 45000,
    paymentMethod: 'Cash',
    paidBy: 'Bassey Okon (Store Mgr)',
    expenseDate: '2026-08-02',
    vendor: 'Calabar Warehouse Labor Union',
    receiptNumber: 'CWLU-771',
    notes: 'Paid 6 offloaders @ N7,500 each for heavy offloading',
    status: 'Paid',
    hasAttachment: false,
  },
  {
    id: 'exp-104',
    expenseNumber: 'EXP-2026-084',
    category: 'Electricity',
    description: 'PHED Commercial Electricity prepaid meter top-up for main store & warehouse',
    amount: 85000,
    paymentMethod: 'Bank Transfer',
    paidBy: 'Mercy Edet John (MD)',
    expenseDate: '2026-07-28',
    vendor: 'Port Harcourt Electricity Distribution Co.',
    receiptNumber: 'PHED-44129',
    notes: 'Token loaded to meter # 0418-2291-881',
    status: 'Paid',
    hasAttachment: true,
  },
  {
    id: 'exp-105',
    expenseNumber: 'EXP-2026-085',
    category: 'Packaging Materials',
    description: 'Bulk purchase of heavy plastic branded shopping bags & heavy twine ropes',
    amount: 120000,
    paymentMethod: 'Cash',
    paidBy: 'Grace Etim (Sales Lead)',
    expenseDate: '2026-07-27',
    vendor: 'Calabar Packaging Solutions',
    receiptNumber: 'CPS-3042',
    notes: '5,000 customized 25kg sacks and binding straps',
    status: 'Paid',
    hasAttachment: true,
  },
  {
    id: 'exp-106',
    expenseNumber: 'EXP-2026-086',
    category: 'Staff Welfare',
    description: 'Monthly staff lunch allowance and clean drinking water dispenser refills',
    amount: 65000,
    paymentMethod: 'Cash',
    paidBy: 'Grace Etim (Sales Lead)',
    expenseDate: '2026-07-25',
    vendor: 'Cally Pure Water Supplies',
    receiptNumber: 'CPW-109',
    notes: 'Weekly water bottles and team end-of-week lunch',
    status: 'Paid',
    hasAttachment: false,
  },
  {
    id: 'exp-107',
    expenseNumber: 'EXP-2026-087',
    category: 'Internet',
    description: 'MTN Business 5G Broadband monthly unlimited subscription for POS terminals',
    amount: 35000,
    paymentMethod: 'Bank Transfer',
    paidBy: 'Mercy Edet John (MD)',
    expenseDate: '2026-07-24',
    vendor: 'MTN Nigeria Communication Ltd',
    receiptNumber: 'MTN-881023',
    notes: 'High-speed broadband for cloud backup & online POS sync',
    status: 'Paid',
    hasAttachment: true,
  },
  {
    id: 'exp-108',
    expenseNumber: 'EXP-2026-088',
    category: 'Equipment Repairs',
    description: 'Calibration and hydraulic pump repair for depot digital weighing scale',
    amount: 28000,
    paymentMethod: 'Cash',
    paidBy: 'Bassey Okon (Store Mgr)',
    expenseDate: '2026-07-20',
    vendor: 'Precision Tech Repairs Calabar',
    receiptNumber: 'PTR-551',
    notes: 'Scale calibrated back to exact 0.01kg margin',
    status: 'Paid',
    hasAttachment: false,
  },
  {
    id: 'exp-109',
    expenseNumber: 'EXP-2026-089',
    category: 'Shop Rent',
    description: 'Quarterly store extension warehouse lease payment',
    amount: 750000,
    paymentMethod: 'Bank Transfer',
    paidBy: 'Mercy Edet John (MD)',
    expenseDate: '2026-07-01',
    vendor: 'Calabar Commercial Properties Ltd',
    receiptNumber: 'CCP-2026-Q3',
    notes: 'Store 2 lease renewal covering Q3 2026',
    status: 'Approved',
    hasAttachment: true,
  },
  {
    id: 'exp-110',
    expenseNumber: 'EXP-2026-090',
    category: 'Security',
    description: 'Monthly night guard security service fee for main warehouse & retail outlet',
    amount: 90000,
    paymentMethod: 'Bank Transfer',
    paidBy: 'Mercy Edet John (MD)',
    expenseDate: '2026-07-30',
    vendor: 'Calabar Vigilante & Protection Guards',
    receiptNumber: 'CVP-782',
    notes: '2 night guards on 12-hour shifts daily',
    status: 'Paid',
    hasAttachment: true,
  },
  {
    id: 'exp-111',
    expenseNumber: 'EXP-2026-091',
    category: 'Staff Salary',
    description: 'July staff monthly payroll disbursement for 8 store staff members',
    amount: 1450000,
    paymentMethod: 'Bank Transfer',
    paidBy: 'Mercy Edet John (MD)',
    expenseDate: '2026-07-31',
    vendor: 'Internal Payroll',
    receiptNumber: 'PAY-2026-07',
    notes: 'All monthly salaries paid in full',
    status: 'Paid',
    hasAttachment: true,
  },
  {
    id: 'exp-112',
    expenseNumber: 'EXP-2026-092',
    category: 'Shop Maintenance',
    description: 'Roof leak repair and repainting of warehouse loading bay after heavy rains',
    amount: 52000,
    paymentMethod: 'Cash',
    paidBy: 'Bassey Okon (Store Mgr)',
    expenseDate: '2026-08-01',
    vendor: 'Etim Carpenters & Builders',
    receiptNumber: 'ECB-004',
    notes: 'Pending final sign-off inspection',
    status: 'Pending',
    hasAttachment: false,
  },
];

export const mockCashbookData: CashbookTransaction[] = [
  {
    id: 'cb-001',
    date: '2026-08-02 11:30 AM',
    reference: 'SALES-AUG02-01',
    type: 'IN',
    category: 'Daily Sales',
    description: 'Over-the-counter cash sales intake (Morning Shift)',
    amount: 780000,
    runningBalance: 1845000,
    handledBy: 'Grace Etim',
    paymentMethod: 'Cash',
  },
  {
    id: 'cb-002',
    date: '2026-08-02 09:15 AM',
    reference: 'EXP-2026-083',
    type: 'OUT',
    category: 'Loading & Offloading',
    description: 'Offloading labor fee for trailer truck of BUA Flour',
    amount: 45000,
    runningBalance: 1065000,
    handledBy: 'Bassey Okon',
    paymentMethod: 'Cash',
  },
  {
    id: 'cb-003',
    date: '2026-08-01 04:45 PM',
    reference: 'BANK-DEP-099',
    type: 'OUT',
    category: 'Bank Deposit',
    description: 'Physical cash deposit to First Bank corporate account',
    amount: 1500000,
    runningBalance: 1110000,
    handledBy: 'Mercy Edet John',
    paymentMethod: 'Cash',
  },
  {
    id: 'cb-004',
    date: '2026-08-01 02:00 PM',
    reference: 'CUST-DEBT-302',
    type: 'IN',
    category: 'Debt Recovery',
    description: 'Cash payment received from Chief Okon (Debtor Account)',
    amount: 250000,
    runningBalance: 2610000,
    handledBy: 'Grace Etim',
    paymentMethod: 'Cash',
  },
  {
    id: 'cb-005',
    date: '2026-08-01 10:30 AM',
    reference: 'SALES-AUG01-ALL',
    type: 'IN',
    category: 'Daily Sales',
    description: 'Total retail counter cash receipts for Aug 1',
    amount: 1420000,
    runningBalance: 2360000,
    handledBy: 'Grace Etim',
    paymentMethod: 'Cash',
  },
  {
    id: 'cb-006',
    date: '2026-07-31 05:00 PM',
    reference: 'EXP-2026-086',
    type: 'OUT',
    category: 'Staff Welfare',
    description: 'Weekly drinking water & staff refreshments',
    amount: 25000,
    runningBalance: 940000,
    handledBy: 'Bassey Okon',
    paymentMethod: 'Cash',
  },
];

export const mockBankAccounts: BankAccount[] = [
  {
    id: 'bank-1',
    bankName: 'First Bank of Nigeria',
    accountName: 'Mercibon Ventures Ltd',
    accountNumberMasked: '•••• •••• 9012',
    accountType: 'Current Account',
    balance: 9850000,
    currency: 'NGN (₦)',
    isDefault: true,
  },
  {
    id: 'bank-2',
    bankName: 'Access Bank Plc',
    accountName: 'Mercibon Ventures Operations',
    accountNumberMasked: '•••• •••• 4410',
    accountType: 'Current Account',
    balance: 3420000,
    currency: 'NGN (₦)',
    isDefault: false,
  },
  {
    id: 'bank-3',
    bankName: 'Zenith Bank Plc',
    accountName: 'Mercibon Ventures Reserve',
    accountNumberMasked: '•••• •••• 1189',
    accountType: 'Corporate Savings',
    balance: 1350000,
    currency: 'NGN (₦)',
    isDefault: false,
  },
];

export const mockBankTransactions: BankTransaction[] = [
  {
    id: 'bt-101',
    date: '2026-08-02 10:12 AM',
    bankName: 'First Bank of Nigeria',
    reference: 'TRF-CUST-8841',
    type: 'DEPOSIT',
    description: 'Direct transfer payment for wholesale Rice order from Calabar Bakery Co.',
    amount: 1450000,
    status: 'Completed',
    counterparty: 'Calabar Bakery Co.',
  },
  {
    id: 'bt-102',
    date: '2026-08-01 04:50 PM',
    bankName: 'First Bank of Nigeria',
    reference: 'DEP-CASH-099',
    type: 'DEPOSIT',
    description: 'Shop cash vault deposit by MD',
    amount: 1500000,
    status: 'Completed',
    counterparty: 'Mercibon Shop Vault',
  },
  {
    id: 'bt-103',
    date: '2026-08-01 01:25 PM',
    bankName: 'First Bank of Nigeria',
    reference: 'SUP-PAY-PO101',
    type: 'TRANSFER',
    description: 'Part-payment to Dangote Sugar Refinery Plc for PO-2026-054',
    amount: 500000,
    status: 'Completed',
    counterparty: 'Dangote Sugar Refinery Plc',
  },
  {
    id: 'bt-104',
    date: '2026-07-31 02:40 PM',
    bankName: 'Access Bank Plc',
    reference: 'EXP-PAY-SALARY',
    type: 'WITHDRAWAL',
    description: 'Monthly payroll transfer batch to 8 staff accounts',
    amount: 1450000,
    status: 'Completed',
    counterparty: 'Staff Payroll Disbursement',
  },
  {
    id: 'bt-105',
    date: '2026-07-28 11:05 AM',
    bankName: 'First Bank of Nigeria',
    reference: 'POS-SETTLE-JUL27',
    type: 'DEPOSIT',
    description: 'Moniepoint POS daily merchant auto-settlement',
    amount: 920000,
    status: 'Completed',
    counterparty: 'Moniepoint POS Settlement',
  },
];

export const mockProfitLossStatement: ProfitLossStatement = {
  period: 'July 1 - August 2, 2026 (Current Financial Quarter)',
  revenue: {
    salesRevenue: 42500000,
    wholesaleRevenue: 14800000,
    otherIncome: 450000,
    totalRevenue: 57750000,
  },
  costOfSales: {
    beginningInventory: 18200000,
    purchases: 38400000,
    freightAndInbound: 1250000,
    endingInventory: 24800000,
    costOfGoodsSold: 33050000,
  },
  grossProfit: 24700000,
  operatingExpenses: {
    transportation: 680000,
    fuel: 340000,
    loadingOffloading: 210000,
    rent: 750000,
    staffSalaries: 1450000,
    staffWelfare: 185000,
    utilitiesElectricity: 170000,
    internet: 70000,
    packagingMaterials: 240000,
    maintenanceRepairs: 160000,
    security: 180000,
    miscellaneous: 125000,
    totalExpenses: 4560000,
  },
  operatingProfit: 20140000,
  netProfit: 20140000,
};

export const mockIncomeExpenseChartData = [
  { month: 'Mar 2026', income: 38.2, expenses: 3.4, net: 34.8 },
  { month: 'Apr 2026', income: 41.5, expenses: 3.8, net: 37.7 },
  { month: 'May 2026', income: 44.0, expenses: 4.1, net: 39.9 },
  { month: 'Jun 2026', income: 46.8, expenses: 4.2, net: 42.6 },
  { month: 'Jul 2026', income: 52.4, expenses: 4.5, net: 47.9 },
  { month: 'Aug 2026 (MTD)', income: 48.5, expenses: 4.3, net: 44.2 },
];

export const mockExpenseCategoryBreakdown = [
  { category: 'Staff Salary', amount: 1450000, percentage: 31.8, color: '#10b981' },
  { category: 'Shop Rent', amount: 750000, percentage: 16.4, color: '#3b82f6' },
  { category: 'Transportation', amount: 680000, percentage: 14.9, color: '#f59e0b' },
  { category: 'Fuel', amount: 340000, percentage: 7.5, color: '#ef4444' },
  { category: 'Packaging Materials', amount: 240000, percentage: 5.3, color: '#8b5cf6' },
  { category: 'Loading & Offloading', amount: 210000, percentage: 4.6, color: '#ec4899' },
  { category: 'Security', amount: 180000, percentage: 3.9, color: '#64748b' },
  { category: 'Utilities & Others', amount: 710000, percentage: 15.6, color: '#06b6d4' },
];
