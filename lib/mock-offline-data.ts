export type ConnectionStatusType =
  | 'online'
  | 'offline'
  | 'slow'
  | 'reconnecting'
  | 'synchronizing'
  | 'sync_complete'
  | 'sync_failed';

export interface DeviceInfo {
  id: string;
  name: string;
  type: 'POS Terminal' | 'Tablet' | 'Desktop Laptop' | 'Mobile Handheld';
  browser: string;
  os: string;
  ipAddress: string;
  location: string;
  lastSync: string;
  isCurrentDevice: boolean;
  status: 'Active' | 'Idle' | 'Offline';
}

export interface SyncQueueItem {
  id: string;
  module:
    | 'POS Sales'
    | 'Product Creation'
    | 'Inventory Adjustments'
    | 'Purchase Orders'
    | 'Goods Received'
    | 'Customer Payments'
    | 'Supplier Payments'
    | 'Expense Entries'
    | 'Staff Records';
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'RECORD_PAYMENT';
  description: string;
  amount?: number;
  date: string;
  device: string;
  status: 'Pending' | 'Syncing' | 'Failed' | 'Completed';
  retryCount: number;
  errorMessage?: string;
  payload: Record<string, any>;
}

export interface SyncHistoryLog {
  id: string;
  type: 'Automatic' | 'Manual' | 'Scheduled';
  status: 'Success' | 'Failed' | 'Partial';
  durationSeconds: number;
  recordsUploaded: number;
  recordsDownloaded: number;
  timestamp: string;
  triggeredBy: string;
  summary: string;
}

export interface ConflictItem {
  id: string;
  module: 'Inventory' | 'Customer' | 'Expense' | 'Sales';
  entityName: string;
  entityId: string;
  conflictType:
    | 'Inventory Stock Collision'
    | 'Customer Profile Overwrite'
    | 'Expense Record Mismatch'
    | 'Duplicate Invoice Reference';
  timestamp: string;
  deviceLocal: string;
  deviceRemote: string;
  localVersion: {
    updatedBy: string;
    updatedAt: string;
    fields: Record<string, any>;
  };
  serverVersion: {
    updatedBy: string;
    updatedAt: string;
    fields: Record<string, any>;
  };
  status: 'Unresolved' | 'Resolved';
  resolutionChoice?: 'local' | 'server' | 'merged';
}

export interface StorageStats {
  usedMB: number;
  totalMB: number;
  cachedRecordsCount: number;
  pendingQueueSizeMB: number;
  lastCleanup: string;
  breakdown: {
    category: string;
    sizeMB: number;
    count: number;
  }[];
}

export interface OfflineSettingsState {
  autoSync: boolean;
  syncWifiOnly: boolean;
  syncOnStartup: boolean;
  backgroundSync: boolean;
  dataCompression: boolean;
  autoCleanupDays: number;
  offlineNotifications: boolean;
  syncIntervalMinutes: number;
}

export const mockDevices: DeviceInfo[] = [
  {
    id: 'DEV-001',
    name: 'Counter 1 POS Terminal (Etim Edem Main)',
    type: 'POS Terminal',
    browser: 'Chrome 127.0 (Android Kiosk)',
    os: 'Android 14 POS System',
    ipAddress: '192.168.1.104',
    location: 'Etim Edem Park Main Store, Calabar',
    lastSync: '2 minutes ago',
    isCurrentDevice: true,
    status: 'Active',
  },
  {
    id: 'DEV-002',
    name: 'Warehouse Stock Handheld (Bogobiri Depot)',
    type: 'Mobile Handheld',
    browser: 'Safari 17.4 (iOS Tablet)',
    os: 'iPadOS 17.5',
    ipAddress: '192.168.1.118',
    location: 'Bogobiri Grain Depot, Calabar',
    lastSync: '14 minutes ago',
    isCurrentDevice: false,
    status: 'Active',
  },
  {
    id: 'DEV-003',
    name: 'Manager Laptop (Finance Admin)',
    type: 'Desktop Laptop',
    browser: 'Chrome 128.0 (Windows)',
    os: 'Windows 11 Pro',
    ipAddress: '192.168.1.50',
    location: 'Mercibon HQ Executive Suite, Calabar',
    lastSync: '1 hour ago',
    isCurrentDevice: false,
    status: 'Idle',
  },
  {
    id: 'DEV-004',
    name: 'Counter 2 Checkout Terminal',
    type: 'POS Terminal',
    browser: 'Firefox 126.0 (Linux)',
    os: 'Ubuntu 22.04 LTS',
    ipAddress: '192.168.1.106',
    location: 'Watt Market Annex, Calabar',
    lastSync: 'Yesterday at 17:45',
    isCurrentDevice: false,
    status: 'Offline',
  },
];

export const mockSyncQueue: SyncQueueItem[] = [
  {
    id: 'Q-9081',
    module: 'POS Sales',
    action: 'CREATE',
    description: 'Offline Checkout: Invoice #INV-2026-089 (Customer: Chief Okafor)',
    amount: 345000,
    date: '2026-08-02 10:14 AM',
    device: 'Counter 1 POS Terminal',
    status: 'Pending',
    retryCount: 0,
    payload: {
      customer: 'Chief Okafor',
      itemsCount: 15,
      total: 345000,
      paymentMethod: 'Cash',
      currency: 'NGN',
    },
  },
  {
    id: 'Q-9082',
    module: 'Inventory Adjustments',
    action: 'UPDATE',
    description: 'Stock Count Delta: Mama Gold Rice 50kg (-4 Bags damaged intake)',
    date: '2026-08-02 09:48 AM',
    device: 'Warehouse Stock Handheld',
    status: 'Pending',
    retryCount: 1,
    payload: {
      sku: 'RIC-MG-50KG',
      adjustmentDelta: -4,
      reason: 'Water Leakage In Storage B',
    },
  },
  {
    id: 'Q-9083',
    module: 'Customer Payments',
    action: 'RECORD_PAYMENT',
    description: 'Offline Debt Payment: Alhaji Dangote Foods (₦500,000 Cash Received)',
    amount: 500000,
    date: '2026-08-02 09:30 AM',
    device: 'Counter 1 POS Terminal',
    status: 'Syncing',
    retryCount: 0,
    payload: {
      customerId: 'CUST-002',
      customerName: 'Alhaji Dangote Foods',
      paymentAmount: 500000,
      collectorStaff: 'Tunde Bakare',
    },
  },
  {
    id: 'Q-9084',
    module: 'Expense Entries',
    action: 'CREATE',
    description: 'Shop Maintenance: 50 Liters Diesel Generator Fuel (₦62,500)',
    amount: 62500,
    date: '2026-08-02 08:15 AM',
    device: 'Manager Laptop',
    status: 'Failed',
    retryCount: 3,
    errorMessage: 'Network connection dropped during transaction payload commit. Server socket timeout.',
    payload: {
      category: 'Utilities & Fuel',
      vendor: 'Mikano Fuel Service',
      amount: 62500,
      receiptNumber: 'REC-GEN-991',
    },
  },
  {
    id: 'Q-9085',
    module: 'Goods Received',
    action: 'CREATE',
    description: 'GRN Inspection Intake #GRN-2026-402 (Golden Fertilizer Supplies)',
    amount: 1850000,
    date: '2026-08-01 04:20 PM',
    device: 'Warehouse Stock Handheld',
    status: 'Pending',
    retryCount: 0,
    payload: {
      poRef: 'PO-2026-044',
      supplier: 'Golden Fertilizer Corp',
      quantityReceived: 100,
      inspector: 'Emeka Nwosu',
    },
  },
  {
    id: 'Q-9086',
    module: 'Product Creation',
    action: 'CREATE',
    description: 'New SKU Entry: Peak Powdered Milk 900g Tin (Wholesale Carton)',
    amount: 48000,
    date: '2026-08-01 02:10 PM',
    device: 'Manager Laptop',
    status: 'Pending',
    retryCount: 0,
    payload: {
      sku: 'MILK-PEAK-900G',
      costPrice: 42000,
      sellingPrice: 48000,
      reorderLevel: 20,
    },
  },
  {
    id: 'Q-9087',
    module: 'Supplier Payments',
    action: 'RECORD_PAYMENT',
    description: 'Vendor Outstandings: Outbound Bank Transfer to Dangote Sugar Refinery',
    amount: 1200000,
    date: '2026-08-01 11:05 AM',
    device: 'Counter 1 POS Terminal',
    status: 'Failed',
    retryCount: 2,
    errorMessage: 'Vendor Ledger lock conflict. Pending background reconciliation.',
    payload: {
      supplierId: 'SUPP-001',
      supplierName: 'Dangote Sugar Refinery Plc',
      amountPaid: 1200000,
      bankRef: 'TRF/2026/908211',
    },
  },
];

export const mockSyncHistory: SyncHistoryLog[] = [
  {
    id: 'LOG-7701',
    type: 'Automatic',
    status: 'Success',
    durationSeconds: 3.2,
    recordsUploaded: 14,
    recordsDownloaded: 88,
    timestamp: '2026-08-02 08:00 AM',
    triggeredBy: 'Background Monitor Worker',
    summary: 'Full bi-directional sync completed. POS catalog updated with 88 fresh prices.',
  },
  {
    id: 'LOG-7702',
    type: 'Manual',
    status: 'Success',
    durationSeconds: 1.8,
    recordsUploaded: 6,
    recordsDownloaded: 12,
    timestamp: '2026-08-01 07:30 PM',
    triggeredBy: 'Chinedu Eze (Store Manager)',
    summary: 'Manual End-of-Day reconciliation sync triggered prior to shop closing.',
  },
  {
    id: 'LOG-7703',
    type: 'Scheduled',
    status: 'Partial',
    durationSeconds: 8.5,
    recordsUploaded: 9,
    recordsDownloaded: 4,
    timestamp: '2026-08-01 01:00 PM',
    triggeredBy: 'System Auto-Cron',
    summary: 'Partial sync due to 3G network latency spike in Bogobiri depot node. 2 items deferred.',
  },
  {
    id: 'LOG-7704',
    type: 'Automatic',
    status: 'Failed',
    durationSeconds: 15.0,
    recordsUploaded: 0,
    recordsDownloaded: 0,
    timestamp: '2026-08-01 09:15 AM',
    triggeredBy: 'Connectivity Reconnect Event',
    summary: 'Connection drop: Server DNS resolution failed during handshake protocol.',
  },
  {
    id: 'LOG-7705',
    type: 'Manual',
    status: 'Success',
    durationSeconds: 4.1,
    recordsUploaded: 22,
    recordsDownloaded: 140,
    timestamp: '2026-07-31 06:45 PM',
    triggeredBy: 'Blessing Adebayo (Accountant)',
    summary: 'Pre-audit synchronization of weekly ledger entries and sales receipts.',
  },
];

export const mockConflicts: ConflictItem[] = [
  {
    id: 'CONF-101',
    module: 'Inventory',
    entityName: 'Mama Gold Pure Parboiled Rice 50kg',
    entityId: 'SKU-RIC-MG-50',
    conflictType: 'Inventory Stock Collision',
    timestamp: '2026-08-02 09:15 AM',
    deviceLocal: 'Counter 1 POS Terminal',
    deviceRemote: 'Bogobiri Depot Handheld',
    localVersion: {
      updatedBy: 'Tunde Bakare (Counter 1)',
      updatedAt: '2026-08-02 09:12 AM',
      fields: {
        stockOnHand: 42,
        reorderThreshold: 15,
        unitPrice: 62000,
        notes: 'Deducted 3 bags for direct cash walk-in buyer.',
      },
    },
    serverVersion: {
      updatedBy: 'Ibrahim Musa (Bogobiri Depot)',
      updatedAt: '2026-08-02 09:14 AM',
      fields: {
        stockOnHand: 38,
        reorderThreshold: 20,
        unitPrice: 63500,
        notes: 'Adjusted stock after bulk pallet stocktake audit.',
      },
    },
    status: 'Unresolved',
  },
  {
    id: 'CONF-102',
    module: 'Customer',
    entityName: 'Alhaji Dangote Foods & Provision Stores',
    entityId: 'CUST-002',
    conflictType: 'Customer Profile Overwrite',
    timestamp: '2026-08-01 03:40 PM',
    deviceLocal: 'Manager Laptop',
    deviceRemote: 'Counter 2 Checkout Terminal',
    localVersion: {
      updatedBy: 'Chinedu Eze (Manager)',
      updatedAt: '2026-08-01 03:35 PM',
      fields: {
        creditLimit: 5000000,
        discountCategory: 'VIP Wholesale (5%)',
        phone: '+234 803 111 2233',
        address: 'Plot 44 Commercial Layout, Watt Market, Calabar',
      },
    },
    serverVersion: {
      updatedBy: 'Aisha Bello (Cashier)',
      updatedAt: '2026-08-01 03:38 PM',
      fields: {
        creditLimit: 3500000,
        discountCategory: 'Standard Wholesale (3%)',
        phone: '+234 803 111 2233',
        address: 'Block 12 Etim Edem Park Road, Calabar',
      },
    },
    status: 'Unresolved',
  },
  {
    id: 'CONF-103',
    module: 'Expense',
    entityName: 'Generator Fuel Purchase - August Batch A',
    entityId: 'EXP-8891',
    conflictType: 'Expense Record Mismatch',
    timestamp: '2026-08-01 11:20 AM',
    deviceLocal: 'Counter 1 POS Terminal',
    deviceRemote: 'Headquarters Server',
    localVersion: {
      updatedBy: 'Tunde Bakare',
      updatedAt: '2026-08-01 11:15 AM',
      fields: {
        amount: 62500,
        paymentSource: 'Petty Cash Drawer',
        category: 'Generator Fuel & Oil',
      },
    },
    serverVersion: {
      updatedBy: 'Blessing Adebayo',
      updatedAt: '2026-08-01 11:18 AM',
      fields: {
        amount: 65000,
        paymentSource: 'First Bank Corporate Account',
        category: 'Utilities',
      },
    },
    status: 'Unresolved',
  },
  {
    id: 'CONF-104',
    module: 'Sales',
    entityName: 'Invoice #INV-2026-077 (Walk-in Cash Sale)',
    entityId: 'INV-2026-077',
    conflictType: 'Duplicate Invoice Reference',
    timestamp: '2026-07-31 05:00 PM',
    deviceLocal: 'Counter 1 POS Terminal',
    deviceRemote: 'Counter 2 Checkout Terminal',
    localVersion: {
      updatedBy: 'Tunde Bakare',
      updatedAt: '2026-07-31 04:55 PM',
      fields: {
        totalAmount: 185000,
        itemsCount: 4,
        paymentMethod: 'Cash',
      },
    },
    serverVersion: {
      updatedBy: 'Kemi Adeleke',
      updatedAt: '2026-07-31 04:58 PM',
      fields: {
        totalAmount: 210000,
        itemsCount: 5,
        paymentMethod: 'POS Card Transfer',
      },
    },
    status: 'Unresolved',
  },
];

export const mockStorageStats: StorageStats = {
  usedMB: 28.4,
  totalMB: 512.0,
  cachedRecordsCount: 4890,
  pendingQueueSizeMB: 1.8,
  lastCleanup: '2026-07-30 11:00 PM',
  breakdown: [
    { category: 'Product Catalog & Prices', sizeMB: 12.5, count: 2450 },
    { category: 'Customer Debtors Database', sizeMB: 6.2, count: 1120 },
    { category: 'POS Transactions Cache', sizeMB: 4.8, count: 860 },
    { category: 'Image Thumbnails & Receipts', sizeMB: 3.1, count: 420 },
    { category: 'Pending Outbound Mutations', sizeMB: 1.8, count: 40 },
  ],
};

export const mockDefaultSettings: OfflineSettingsState = {
  autoSync: true,
  syncWifiOnly: false,
  syncOnStartup: true,
  backgroundSync: true,
  dataCompression: true,
  autoCleanupDays: 30,
  offlineNotifications: true,
  syncIntervalMinutes: 5,
};
