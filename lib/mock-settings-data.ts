// Mock Settings Data for Mercibon Ventures RBMS

export interface BusinessConfig {
  name: string;
  ownerName: string;
  tagline: string;
  rcNumber: string;
  tinNumber: string;
  email: string;
  phone: string;
  alternatePhone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  country: string;
  currencySymbol: string;
  currencyCode: string;
  timeZone: string;
  language: string;
  taxRate: number; // e.g., 7.5% VAT in Nigeria
  vatEnabled: boolean;
  tinTaxId: string;
  receiptFooterNote: string;
  returnPolicyText: string;
}

export interface BranchDepotInfo {
  id: string;
  name: string;
  type: 'Main Store' | 'Wholesale Depot' | 'Retail Outlet' | 'Warehouse';
  address: string;
  manager: string;
  phone: string;
  isMainBranch: boolean;
  status: 'Active' | 'Maintenance' | 'Inactive';
}

export interface POSConfig {
  defaultPaymentMethod: 'Cash' | 'POS Transfer' | 'Card' | 'Store Credit';
  receiptPrinter: string;
  receiptWidth: '58mm' | '80mm' | 'A4 Invoice';
  autoPrintReceipt: boolean;
  barcodeScannerEnabled: boolean;
  soundFeedback: boolean;
  cashDrawerAutoOpen: boolean;
  requireCustomerInfo: boolean;
  defaultCashier: string;
  quickDiscountMaxPercent: number;
  salesConfirmationModal: boolean;
  allowNegativeStockSales: boolean;
  offlineTransactionLimit: number;
}

export interface InventoryConfig {
  lowStockThresholdDefault: number;
  criticalStockThreshold: number;
  autoReorderAlerts: boolean;
  skuGeneratorFormat: string; // e.g. "MVC-{CAT}-{RAND4}"
  defaultValuationMethod: 'FIFO' | 'LIFO' | 'Weighted Average';
  defaultUnitOfMeasure: 'Bags' | 'Cartons' | 'Kgs' | 'Pieces' | 'Gallons';
  defaultSupplierId: string;
  autoCategorizeItems: boolean;
  expiryNoticeDays: number;
}

export interface SalesConfig {
  invoicePrefix: string;
  receiptPrefix: string;
  quotePrefix: string;
  allowCreditSales: boolean;
  maxCreditDays: number;
  maxCreditAmountPerCustomer: number;
  discountApprovalThreshold: number; // percentage requiring manager approval
  returnPolicyDays: number;
  requireManagerForRefund: boolean;
  defaultVatApplied: boolean;
}

export interface NotificationSettingItem {
  id: string;
  category: 'Inventory' | 'Sales' | 'Finance' | 'Security' | 'Offline';
  title: string;
  description: string;
  inApp: boolean;
  email: boolean;
  sms: boolean;
}

export interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  ipAddress: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface BackupHistoryItem {
  id: string;
  date: string;
  size: string;
  type: 'Manual' | 'Scheduled Daily' | 'Pre-Update';
  status: 'Success' | 'Failed' | 'In Progress';
  recordsCount: number;
  downloadUrl: string;
}

export interface DiagnosticMetrics {
  appVersion: string;
  buildHash: string;
  environment: string;
  browserName: string;
  deviceOS: string;
  screenResolution: string;
  estimatedMemoryUsage: string;
  indexedDbStorageUsed: string;
  offlineSyncState: 'Online (Synchronized)' | 'Offline (Pending Sync)';
  healthScore: number;
  lastSyncTimestamp: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'General' | 'POS & Sales' | 'Inventory' | 'Offline Sync' | 'Security';
}

export interface KeyboardShortcutItem {
  keyCombo: string;
  description: string;
  category: 'POS Terminal' | 'Navigation' | 'Inventory' | 'Global';
}

export interface ProductionChecklistModule {
  id: string;
  moduleName: string;
  description: string;
  status: 'Complete' | 'In Review' | 'Pending Backend';
  completionPercent: number;
  itemCount: number;
  completedItems: number;
}

// MOCK INITIAL STATE DATA

export const initialBusinessConfig: BusinessConfig = {
  name: 'Mercibon Ventures',
  ownerName: 'Mercy Edet John',
  tagline: 'Premier Agro-Commodity, Grains & Provisions Depot',
  rcNumber: 'RC-3891042',
  tinNumber: '29384750-0001',
  email: 'contact@mercibonventures.com',
  phone: '+234 803 123 4567',
  alternatePhone: '+234 802 987 6543',
  website: 'https://mercibonventures.com',
  address: 'No. 14 Etim Edem Park Market Road',
  city: 'Calabar',
  state: 'Cross River State',
  country: 'Nigeria',
  currencySymbol: '₦',
  currencyCode: 'NGN',
  timeZone: 'Africa/Lagos (GMT+1)',
  language: 'English (UK / NG)',
  taxRate: 7.5,
  vatEnabled: true,
  tinTaxId: 'TIN-99482716-CR',
  receiptFooterNote: 'Thank you for buying from Mercibon Ventures! Goods sold in good condition are non-refundable after 48 hours.',
  returnPolicyText: 'Returns must be accompanied by the original receipt within 48 hours of purchase. Items must be sealed and undamaged.',
};

export const mockBranches: BranchDepotInfo[] = [
  {
    id: 'BR-001',
    name: 'Etim Edem Park Main Store',
    type: 'Main Store',
    address: 'No. 14 Etim Edem Park Market Road, Calabar',
    manager: 'Mercy Edet John',
    phone: '+234 803 123 4567',
    isMainBranch: true,
    status: 'Active',
  },
  {
    id: 'BR-002',
    name: 'Watt Market Grain Depot',
    type: 'Wholesale Depot',
    address: 'Block B, Watt Market Central, Calabar',
    manager: 'Bassey Okon Effiong',
    phone: '+234 805 222 3344',
    isMainBranch: false,
    status: 'Active',
  },
  {
    id: 'BR-003',
    name: 'Bogobiri Provisions Depot',
    type: 'Wholesale Depot',
    address: 'No. 45 Bogobiri Street, Calabar',
    manager: 'Ahmed Musa Ibrahim',
    phone: '+234 802 333 4455',
    isMainBranch: false,
    status: 'Active',
  },
  {
    id: 'BR-004',
    name: 'Marian Market Annex Store',
    type: 'Retail Outlet',
    address: 'Stall 12 Marian Urban Market, Calabar',
    manager: 'Grace Blessing Utin',
    phone: '+234 806 444 5566',
    isMainBranch: false,
    status: 'Active',
  },
];

export const initialPOSConfig: POSConfig = {
  defaultPaymentMethod: 'POS Transfer',
  receiptPrinter: 'Epson TM-T88VI Thermal Receipt Printer',
  receiptWidth: '80mm',
  autoPrintReceipt: true,
  barcodeScannerEnabled: true,
  soundFeedback: true,
  cashDrawerAutoOpen: true,
  requireCustomerInfo: false,
  defaultCashier: 'Grace Blessing Utin',
  quickDiscountMaxPercent: 10,
  salesConfirmationModal: true,
  allowNegativeStockSales: false,
  offlineTransactionLimit: 500000,
};

export const initialInventoryConfig: InventoryConfig = {
  lowStockThresholdDefault: 20,
  criticalStockThreshold: 5,
  autoReorderAlerts: true,
  skuGeneratorFormat: 'MVC-GRAIN-######',
  defaultValuationMethod: 'Weighted Average',
  defaultUnitOfMeasure: 'Bags',
  defaultSupplierId: 'SUP-001',
  autoCategorizeItems: true,
  expiryNoticeDays: 30,
};

export const initialSalesConfig: SalesConfig = {
  invoicePrefix: 'INV-MVC-',
  receiptPrefix: 'REC-MVC-',
  quotePrefix: 'EST-MVC-',
  allowCreditSales: true,
  maxCreditDays: 30,
  maxCreditAmountPerCustomer: 5000000,
  discountApprovalThreshold: 15,
  returnPolicyDays: 2,
  requireManagerForRefund: true,
  defaultVatApplied: true,
};

export const mockNotificationSettings: NotificationSettingItem[] = [
  {
    id: 'NOTIF-01',
    category: 'Inventory',
    title: 'Low Stock Level Warning',
    description: 'Receive immediate alerts when commodity bags fall below safety thresholds.',
    inApp: true,
    email: true,
    sms: false,
  },
  {
    id: 'NOTIF-02',
    category: 'Sales',
    title: 'High-Value Sale Confirmation',
    description: 'Alert when a single transaction exceeds ₦2,000,000 in bulk orders.',
    inApp: true,
    email: true,
    sms: true,
  },
  {
    id: 'NOTIF-03',
    category: 'Finance',
    title: 'Daily Cash & Bank Reconciliation',
    description: 'End-of-day summary digest of POS transfers, cash drawer, and expenses.',
    inApp: true,
    email: true,
    sms: false,
  },
  {
    id: 'NOTIF-04',
    category: 'Security',
    title: 'New Device Login Attempt',
    description: 'Instant notification when staff log into POS terminal from an unrecognized IP.',
    inApp: true,
    email: true,
    sms: true,
  },
  {
    id: 'NOTIF-05',
    category: 'Offline',
    title: 'Offline Outbound Sync Status',
    description: 'Notification when pending offline transactions are synced to cloud.',
    inApp: true,
    email: false,
    sms: false,
  },
];

export const mockActiveSessions: ActiveSession[] = [
  {
    id: 'SESS-01',
    device: 'POS Terminal Master (HP Touch All-in-One)',
    browser: 'Chrome 124.0.0 (Windows 11)',
    ipAddress: '197.210.64.12 (MTN Nigeria)',
    location: 'Calabar, Cross River State',
    lastActive: 'Active Now (Current Session)',
    isCurrent: true,
  },
  {
    id: 'SESS-02',
    device: 'Depot iPad Pro 12.9"',
    browser: 'Safari Mobile 17.4 (iPadOS)',
    ipAddress: '102.89.23.44 (Airtel Nigeria)',
    location: 'Watt Market Depot, Calabar',
    lastActive: '24 minutes ago',
    isCurrent: false,
  },
  {
    id: 'SESS-03',
    device: 'Owner MacBook Air M2',
    browser: 'Chrome 125.0.0 (macOS)',
    ipAddress: '197.210.88.91 (Glo Mobile)',
    location: 'Etim Edem Park HQ, Calabar',
    lastActive: '2 hours ago',
    isCurrent: false,
  },
];

export const mockBackupHistory: BackupHistoryItem[] = [
  {
    id: 'BAK-2026-08-01',
    date: 'Aug 01, 2026 — 23:59 WAT',
    size: '18.4 MB',
    type: 'Scheduled Daily',
    status: 'Success',
    recordsCount: 14820,
    downloadUrl: '#',
  },
  {
    id: 'BAK-2026-07-31',
    date: 'Jul 31, 2026 — 23:59 WAT',
    size: '18.1 MB',
    type: 'Scheduled Daily',
    status: 'Success',
    recordsCount: 14610,
    downloadUrl: '#',
  },
  {
    id: 'BAK-2026-07-25',
    date: 'Jul 25, 2026 — 14:30 WAT',
    size: '17.8 MB',
    type: 'Manual',
    status: 'Success',
    recordsCount: 14200,
    downloadUrl: '#',
  },
];

export const mockDiagnosticMetrics: DiagnosticMetrics = {
  appVersion: 'v2.4.0-build.2026',
  buildHash: 'git-rev-c8f94a1',
  environment: 'Production Frontend (Next.js 16 App Router)',
  browserName: 'Google Chrome 126.0 (64-bit)',
  deviceOS: 'Linux / Cloud Run Container (Port 3000)',
  screenResolution: '1920 x 1080 (FHD Responsive)',
  estimatedMemoryUsage: '42.8 MB / 512 MB Allocation',
  indexedDbStorageUsed: '12.4 MB (3,420 Cached Products & Logs)',
  offlineSyncState: 'Online (Synchronized)',
  healthScore: 99,
  lastSyncTimestamp: '2026-08-02 08:45:12 WAT',
};

export const mockFAQS: FAQItem[] = [
  {
    id: 'FAQ-01',
    category: 'POS & Sales',
    question: 'How do I issue a receipt in offline mode when internet connection drops?',
    answer: 'Mercibon Ventures RBMS automatically switches to offline local caching mode. Receipts are saved locally and printed immediately. Once connection returns, background sync updates the cloud ledger automatically.',
  },
  {
    id: 'FAQ-02',
    category: 'Inventory',
    question: 'How is stock calculated between Watt Market Depot and Etim Edem Main Store?',
    answer: 'Each branch depot maintains its independent stock count while sharing a master product catalog. Stock transfers can be initiated from the Stock Transfer screen under Inventory.',
  },
  {
    id: 'FAQ-03',
    category: 'Offline Sync',
    question: 'What happens if two cashiers sell the last bag of Rice simultaneously offline?',
    answer: 'The RBMS offline engine applies conflict resolution policy (First Recorded Offline Timestamp). If an inventory deficit occurs, a stock deficit audit alert is flagged for manager review.',
  },
  {
    id: 'FAQ-04',
    category: 'Security',
    question: 'How do I restrict cashiers from giving unauthorized discounts?',
    answer: 'Navigate to Settings -> Sales or Staff -> Roles. Set the "Discount Approval Threshold" to 15%. Any discount beyond 15% requires an Administrator or Store Manager PIN authorization.',
  },
  {
    id: 'FAQ-05',
    category: 'General',
    question: 'Can I change the default currency symbol to USD or Euro?',
    answer: 'Yes, go to Settings -> Business Profile -> Currency Settings to select NGN (₦), USD ($), or EUR (€). Note that for Mercibon Ventures, ₦ (NGN) is the primary reporting currency.',
  },
];

export const mockKeyboardShortcuts: KeyboardShortcutItem[] = [
  { keyCombo: 'F2 / Alt + N', description: 'Quick New POS Sale Order', category: 'POS Terminal' },
  { keyCombo: 'F4 / Ctrl + F', description: 'Focus Product Search Input', category: 'POS Terminal' },
  { keyCombo: 'F9 / Ctrl + Enter', description: 'Complete Order & Open Payment Modal', category: 'POS Terminal' },
  { keyCombo: 'Ctrl + P', description: 'Print Current Receipt / Invoice', category: 'POS Terminal' },
  { keyCombo: 'Alt + I', description: 'Navigate to Inventory Master', category: 'Navigation' },
  { keyCombo: 'Alt + S', description: 'Navigate to Sales History', category: 'Navigation' },
  { keyCombo: 'Alt + D', description: 'Open System Dashboard Overview', category: 'Navigation' },
  { keyCombo: 'Esc', description: 'Close active modal or reset filters', category: 'Global' },
];

export const mockProductionChecklist: ProductionChecklistModule[] = [
  {
    id: 'MOD-01',
    moduleName: 'Phase 1: Project Setup & Layout',
    description: 'Next.js 16 App Router, Tailwind v4, Lucide icons, dark mode support & responsive sidebar',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 8,
    completedItems: 8,
  },
  {
    id: 'MOD-02',
    moduleName: 'Phase 2: Authentication & Multi-Branch UI',
    description: 'User login interface, multi-branch depot switcher (Etim Edem, Watt Market, Bogobiri)',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 6,
    completedItems: 6,
  },
  {
    id: 'MOD-03',
    moduleName: 'Phase 3: Executive Dashboard',
    description: 'KPI summary, sales trends chart, low stock alerts, top products, recent activity stream',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 10,
    completedItems: 10,
  },
  {
    id: 'MOD-04',
    moduleName: 'Phase 4: Product Management & Categories',
    description: 'Product list, filtering, CRUD forms, category hierarchy, unit conversions (Bags, Cartons)',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 12,
    completedItems: 12,
  },
  {
    id: 'MOD-05',
    moduleName: 'Phase 5: Inventory Control & Stock Tracking',
    description: 'Stock levels, low stock warnings, stock adjustments, inventory valuation, stock history',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 10,
    completedItems: 10,
  },
  {
    id: 'MOD-06',
    moduleName: 'Phase 6: Multi-Warehouse & Stock Transfers',
    description: 'Inter-depot stock transfers, transfer approval workflow, dispatch & receiving logs',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 8,
    completedItems: 8,
  },
  {
    id: 'MOD-07',
    moduleName: 'Phase 7: Point of Sale (POS) Terminal',
    description: 'Barcode search, cart management, instant discount, multi-payment, thermal receipt print preview',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 14,
    completedItems: 14,
  },
  {
    id: 'MOD-08',
    moduleName: 'Phase 8: Sales History & Returns',
    description: 'Sales ledger, filter by date/branch, receipt lookup, credit sales, customer return requests',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 10,
    completedItems: 10,
  },
  {
    id: 'MOD-09',
    moduleName: 'Phase 9: Customers & Credit Control',
    description: 'Customer directory, credit limit tracking, debt aging report, payment collection logs',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 10,
    completedItems: 10,
  },
  {
    id: 'MOD-10',
    moduleName: 'Phase 10: Suppliers & Procurement',
    description: 'Supplier directory, purchase orders (PO), receiving goods note (GRN), accounts payable',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 10,
    completedItems: 10,
  },
  {
    id: 'MOD-11',
    moduleName: 'Phase 11: Financial Management & Analytics',
    description: 'Income statement (P&L), expense tracking, cash flow, revenue charts, VAT reporting',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 12,
    completedItems: 12,
  },
  {
    id: 'MOD-12',
    moduleName: 'Phase 12: Offline-First & Synchronization',
    description: 'Outbound mutation queue, sync status indicator, storage manager, conflict resolution engine',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 10,
    completedItems: 10,
  },
  {
    id: 'MOD-13',
    moduleName: 'Phase 13: Staff Management & Permissions',
    description: 'Staff directory, RBAC roles (9 roles), permission matrix, attendance tracking, shift rosters',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 12,
    completedItems: 12,
  },
  {
    id: 'MOD-14',
    moduleName: 'Phase 14: Settings, PWA & Production Readiness',
    description: '15 settings sub-modules, PWA install banner, system diagnostics, production readiness score',
    status: 'Complete',
    completionPercent: 100,
    itemCount: 15,
    completedItems: 15,
  },
];
