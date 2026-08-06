export interface SupplierRecord {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  categoriesSupplied: string[];
  productsSuppliedCount: number;
  lastDeliveryDate: string;
  totalDeliveredOrdersCount: number;
  totalPurchasedValue: number; // NGN
  outstandingPayable: number; // NGN (What Mercibon owes supplier)
  paymentTerms: '14 Days Net' | '30 Days Net' | 'Cash on Delivery' | 'Advance Deposit';
  status: 'Active' | 'Pending Delivery' | 'Under Audit' | 'Inactive';
  bankDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    sortCode?: string;
  };
  notes?: string;
  suppliedProducts: {
    productId: string;
    productName: string;
    category: string;
    suppliedUnit: string;
    wholesaleUnitPrice: number;
    leadTimeDays: number;
  }[];
  deliveryHistory: {
    deliveryNoteNo: string;
    poNumber: string;
    date: string;
    itemsSummary: string;
    totalAmount: number;
    status: 'Received & Verified' | 'Partial Intake' | 'In Transit';
  }[];
  transactionHistory: {
    referenceNo: string;
    date: string;
    type: 'Stock Intake' | 'Payment Sent' | 'Credit Refund' | 'Debit Note';
    amount: number;
    balanceAfter: number;
    method?: string;
    notes?: string;
  }[];
  activityTimeline: {
    id: string;
    title: string;
    description: string;
    date: string;
    type: 'delivery' | 'payment' | 'po_placed' | 'audit';
  }[];
}

export const mockSuppliersList: SupplierRecord[] = [
  {
    id: 'supp-201',
    companyName: 'Dangote Sugar & Salt Refinery Plc',
    contactPerson: 'Alhaji Usman Bello (Regional Manager)',
    phone: '+234 803 112 9988',
    email: 'usman.bello@dangote.com.ng',
    address: 'Port Harcourt Distribution Hub, Rivers State / Lagos Headquarters',
    categoriesSupplied: ['Sugar & Salt', 'Food Ingredients'],
    productsSuppliedCount: 6,
    lastDeliveryDate: '26 Jul 2026',
    totalDeliveredOrdersCount: 54,
    totalPurchasedValue: 68000000,
    outstandingPayable: 4200000,
    paymentTerms: '30 Days Net',
    status: 'Active',
    bankDetails: {
      bankName: 'First Bank of Nigeria',
      accountName: 'Dangote Sugar Refinery Plc Wholesale',
      accountNumber: '2019485721',
    },
    notes: 'Primary national sugar refiner. Delivers 30-ton trailers direct to Calabar Depot. 30-day payment cycle.',
    suppliedProducts: [
      {
        productId: 'pos-3',
        productName: 'Dangote Refined White Sugar (50kg Bag)',
        category: 'Sugar & Salt',
        suppliedUnit: '50kg Bag',
        wholesaleUnitPrice: 72000,
        leadTimeDays: 4,
      },
      {
        productId: 'pos-12',
        productName: 'Dangote Iodized Table Salt (25kg Bag)',
        category: 'Sugar & Salt',
        suppliedUnit: '25kg Bag',
        wholesaleUnitPrice: 18500,
        leadTimeDays: 4,
      },
    ],
    deliveryHistory: [
      {
        deliveryNoteNo: 'DN-DANG-8891',
        poNumber: 'PO-2026-042',
        date: '26 Jul 2026',
        itemsSummary: '100x 50kg Sugar, 50x 25kg Salt',
        totalAmount: 8125000,
        status: 'Received & Verified',
      },
      {
        deliveryNoteNo: 'DN-DANG-8102',
        poNumber: 'PO-2026-031',
        date: '02 Jul 2026',
        itemsSummary: '200x 50kg Sugar',
        totalAmount: 14400000,
        status: 'Received & Verified',
      },
    ],
    transactionHistory: [
      {
        referenceNo: 'TX-DANG-901',
        date: '28 Jul 2026',
        type: 'Payment Sent',
        amount: 4000000,
        balanceAfter: 4200000,
        method: 'Bank Wire Transfer (First Bank)',
        notes: 'Part settlement for DN-DANG-8891',
      },
      {
        referenceNo: 'DN-DANG-8891',
        date: '26 Jul 2026',
        type: 'Stock Intake',
        amount: 8125000,
        balanceAfter: 8200000,
      },
    ],
    activityTimeline: [
      {
        id: 'supp-act-1',
        title: 'Trailer Stock Intake Verified',
        description: 'Received 100 bags of 50kg Sugar at Calabar Warehouse 1.',
        date: '26 Jul 2026',
        type: 'delivery',
      },
      {
        id: 'supp-act-2',
        title: 'Wire Transfer Settlement Sent',
        description: 'Transferred ₦4,000,000 to Dangote First Bank Account.',
        date: '28 Jul 2026',
        type: 'payment',
      },
    ],
  },
  {
    id: 'supp-202',
    companyName: 'BUA Foods Industries Plc',
    contactPerson: 'Mr. Jude Nwachukwu',
    phone: '+234 802 774 1122',
    email: 'jude.nwachukwu@buafoods.com',
    address: 'BUA Port Harcourt Industrial Complex, Rivers State',
    categoriesSupplied: ['Flour & Bakery', 'Sugar & Salt', 'Pasta'],
    productsSuppliedCount: 8,
    lastDeliveryDate: '28 Jul 2026',
    totalDeliveredOrdersCount: 42,
    totalPurchasedValue: 52000000,
    outstandingPayable: 0,
    paymentTerms: 'Advance Deposit',
    status: 'Active',
    bankDetails: {
      bankName: 'BUA Merchant Bank / Access Bank',
      accountName: 'BUA Foods Industries Sales',
      accountNumber: '0049182374',
    },
    notes: 'Key provider of IRS Sugar and BUA Bakery Flour. Requires 100% advance deposit prior to trailer dispatch.',
    suppliedProducts: [
      {
        productId: 'pos-14',
        productName: 'BUA Premium Bakery Flour (50kg)',
        category: 'Flour & Bakery',
        suppliedUnit: '50kg Bag',
        wholesaleUnitPrice: 58000,
        leadTimeDays: 3,
      },
      {
        productId: 'pos-15',
        productName: 'BUA Fortified Sugar (50kg)',
        category: 'Sugar & Salt',
        suppliedUnit: '50kg Bag',
        wholesaleUnitPrice: 71500,
        leadTimeDays: 3,
      },
    ],
    deliveryHistory: [
      {
        deliveryNoteNo: 'DN-BUA-1022',
        poNumber: 'PO-2026-048',
        date: '28 Jul 2026',
        itemsSummary: '150x 50kg BUA Flour',
        totalAmount: 8700000,
        status: 'Received & Verified',
      },
    ],
    transactionHistory: [
      {
        referenceNo: 'TX-BUA-551',
        date: '25 Jul 2026',
        type: 'Payment Sent',
        amount: 8700000,
        balanceAfter: 0,
        method: 'Advance Wire Transfer',
        notes: 'Pre-payment for PO-2026-048',
      },
    ],
    activityTimeline: [
      {
        id: 'supp-act-10',
        title: 'Delivery Confirmed',
        description: '150 bags of BUA Flour offloaded by depot team.',
        date: '28 Jul 2026',
        type: 'delivery',
      },
    ],
  },
  {
    id: 'supp-203',
    companyName: 'Dufil Prima Foods Plc (Indomie)',
    contactPerson: 'Mrs. Florence Uche',
    phone: '+234 803 998 4400',
    email: 'f.uche@indomie.ng',
    address: 'Aba Factory & Eastern Sales Region Depot, Abia State',
    categoriesSupplied: ['Noodles & Pasta'],
    productsSuppliedCount: 12,
    lastDeliveryDate: '29 Jul 2026',
    totalDeliveredOrdersCount: 96,
    totalPurchasedValue: 84000000,
    outstandingPayable: 6100000,
    paymentTerms: '14 Days Net',
    status: 'Pending Delivery',
    bankDetails: {
      bankName: 'Zenith Bank Plc',
      accountName: 'Dufil Prima Foods Eastern Sales',
      accountNumber: '1014883920',
    },
    notes: 'Distributor of Indomie Super Pack, Hungryman, Onion Chicken, Belle Full, and Minime Chinchin.',
    suppliedProducts: [
      {
        productId: 'pos-5',
        productName: 'Indomie Super Pack Noodle (Carton)',
        category: 'Noodles & Pasta',
        suppliedUnit: '40-Pack Carton',
        wholesaleUnitPrice: 11200,
        leadTimeDays: 2,
      },
    ],
    deliveryHistory: [
      {
        deliveryNoteNo: 'DN-DUF-9011',
        poNumber: 'PO-2026-050',
        date: '29 Jul 2026',
        itemsSummary: '500x Indomie Super Pack, 200x Hungryman',
        totalAmount: 7800000,
        status: 'Received & Verified',
      },
    ],
    transactionHistory: [
      {
        referenceNo: 'DN-DUF-9011',
        date: '29 Jul 2026',
        type: 'Stock Intake',
        amount: 7800000,
        balanceAfter: 6100000,
      },
    ],
    activityTimeline: [
      {
        id: 'supp-act-20',
        title: 'New PO Issued',
        description: 'PO-2026-052 submitted for 600 cartons Indomie Onion Chicken.',
        date: '30 Jul 2026',
        type: 'po_placed',
      },
    ],
  },
  {
    id: 'supp-204',
    companyName: 'Flour Mills of Nigeria Plc (Golden Penny)',
    contactPerson: 'Engr. Bassey Archibong',
    phone: '+234 805 221 6677',
    email: 'bassey.archibong@fmnplc.com',
    address: 'Calabar Port Depot & Factory Area, Cross River State',
    categoriesSupplied: ['Flour & Bakery', 'Semovita & Grains', 'Pasta'],
    productsSuppliedCount: 10,
    lastDeliveryDate: '22 Jul 2026',
    totalDeliveredOrdersCount: 68,
    totalPurchasedValue: 92000000,
    outstandingPayable: 1850000,
    paymentTerms: '14 Days Net',
    status: 'Active',
    bankDetails: {
      bankName: 'UBA Plc',
      accountName: 'Flour Mills of Nigeria Depot Operations',
      accountNumber: '1002994832',
    },
    notes: 'Local Calabar Port factory depot. Quick 1-day turnaround for Semovita, Golden Penny Flour, and Macaroni.',
    suppliedProducts: [
      {
        productId: 'pos-1',
        productName: 'Golden Penny Prime Flour (50kg)',
        category: 'Flour & Bakery',
        suppliedUnit: '50kg Bag',
        wholesaleUnitPrice: 59000,
        leadTimeDays: 1,
      },
    ],
    deliveryHistory: [],
    transactionHistory: [],
    activityTimeline: [],
  },
];

export const supplierSummaryStats = {
  activeSuppliersCount: 18,
  totalProductsSupplied: 64,
  lastDeliveriesThisWeek: 8,
  totalOutstandingPayables: 12150000,
  pendingPurchaseOrdersCount: 4,
};
