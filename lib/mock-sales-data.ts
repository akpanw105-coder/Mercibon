export interface POSProductUnit {
  unitName: string;
  price: number;
}

export interface POSProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  imageEmoji: string;
  baseStock: number;
  baseUnit: string;
  units: POSProductUnit[];
}

export interface CartItem {
  cartId: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  selectedUnit: string;
  unitPrice: number;
  quantity: number;
  discount: number;
  lineTotal: number;
}

export interface Customer {
  id: string;
  name: string;
  type: 'Walk-in' | 'Wholesale' | 'Credit Customer';
  phone: string;
  creditLimit?: number;
  outstandingBalance?: number;
}

export interface SaleRecord {
  id: string;
  invoiceNo: string;
  customerName: string;
  customerPhone?: string;
  customerType: 'Walk-in' | 'Wholesale' | 'Credit Customer';
  cashierName: string;
  items: {
    productName: string;
    sku: string;
    unit: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  subtotal: number;
  discount: number;
  tax: number;
  grandTotal: number;
  amountPaid: number;
  changeDue: number;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'POS Card' | 'Mixed Payment' | 'Store Credit';
  paymentDetails?: string;
  status: 'Completed' | 'Refunded' | 'Partial' | 'Credit Pending';
  dateTime: string;
  notes?: string;
}

export const mockPOSProducts: POSProduct[] = [
  {
    id: 'pos-1',
    name: 'Fresh Farm Eggs (Grade A)',
    sku: 'EGG-LRG-001',
    category: 'Eggs',
    imageEmoji: '🥚',
    baseStock: 145,
    baseUnit: 'Crate',
    units: [
      { unitName: 'Crate (30 pcs)', price: 4000 },
      { unitName: 'Half Crate (15 pcs)', price: 2100 },
      { unitName: 'Piece (1 egg)', price: 150 },
    ],
  },
  {
    id: 'pos-2',
    name: 'Caprice Foreign Parboiled Rice (50kg)',
    sku: 'RIC-CAP-050',
    category: 'Rice',
    imageEmoji: '🍚',
    baseStock: 12,
    baseUnit: 'Bag',
    units: [
      { unitName: '50kg Bag', price: 65000 },
      { unitName: 'Half Bag (25kg)', price: 33500 },
      { unitName: 'Paint Bucket (4L)', price: 6000 },
      { unitName: 'Half Paint Bucket', price: 3100 },
      { unitName: 'Mudu', price: 3200 },
      { unitName: 'Half Mudu', price: 1650 },
      { unitName: 'Derica Cup', price: 850 },
    ],
  },
  {
    id: 'pos-3',
    name: 'Akamkpa Yellow Garri',
    sku: 'GAR-YEL-050',
    category: 'Garri',
    imageEmoji: '🌾',
    baseStock: 85,
    baseUnit: 'Bag',
    units: [
      { unitName: '50kg Bag', price: 45000 },
      { unitName: 'Half Bag (25kg)', price: 23000 },
      { unitName: 'Paint Bucket (4L)', price: 4200 },
      { unitName: 'Half Paint Bucket', price: 2150 },
      { unitName: 'Mudu', price: 2200 },
      { unitName: 'Half Mudu', price: 1150 },
      { unitName: 'Derica Cup', price: 600 },
    ],
  },
  {
    id: 'pos-4',
    name: 'Oloyin Brown Honey Beans',
    sku: 'BNS-OLO-050',
    category: 'Beans',
    imageEmoji: '🫘',
    baseStock: 40,
    baseUnit: 'Bag',
    units: [
      { unitName: '50kg Bag', price: 65000 },
      { unitName: 'Half Bag (25kg)', price: 33500 },
      { unitName: 'Paint Bucket (4L)', price: 6000 },
      { unitName: 'Half Paint Bucket', price: 3100 },
      { unitName: 'Mudu', price: 3100 },
      { unitName: 'Half Mudu', price: 1600 },
      { unitName: 'Derica Cup', price: 800 },
    ],
  },
  {
    id: 'pos-5',
    name: 'Pure Red Palm Oil (Calabar Grade)',
    sku: 'POL-RED-025',
    category: 'Palm Oil',
    imageEmoji: '🛢️',
    baseStock: 62,
    baseUnit: 'Jerrycan (25L)',
    units: [
      { unitName: '200L Drum', price: 235000 },
      { unitName: '25L Jerrycan', price: 30000 },
      { unitName: '10 Litres', price: 12500 },
      { unitName: '5 Litres', price: 6500 },
      { unitName: '2 Litres', price: 2700 },
      { unitName: '1 Litre', price: 1400 },
      { unitName: '75cl Bottle', price: 1050 },
      { unitName: '50cl Bottle', price: 700 },
    ],
  },
  {
    id: 'pos-6',
    name: 'Refined Vegetable Groundnut Oil',
    sku: 'GNO-REF-025',
    category: 'Groundnut Oil',
    imageEmoji: '🌻',
    baseStock: 15,
    baseUnit: 'Jerrycan (25L)',
    units: [
      { unitName: '200L Drum', price: 350000 },
      { unitName: '25L Jerrycan', price: 46000 },
      { unitName: '10 Litres', price: 19000 },
      { unitName: '5 Litres', price: 9800 },
      { unitName: '2 Litres', price: 4100 },
      { unitName: '1 Litre', price: 2000 },
      { unitName: '75cl Bottle', price: 1500 },
      { unitName: '50cl Bottle', price: 1000 },
    ],
  },
  {
    id: 'pos-7',
    name: 'Oron Special Red Crayfish',
    sku: 'CRY-ORN-BAG',
    category: 'Crayfish',
    imageEmoji: '🦐',
    baseStock: 28,
    baseUnit: 'Big Bag',
    units: [
      { unitName: 'Roll (10 buckets)', price: 21000 },
      { unitName: 'Half Roll (5 buckets)', price: 11000 },
      { unitName: 'Quarter Roll', price: 5800 },
      { unitName: 'Paint Bucket', price: 2400 },
      { unitName: 'Kilogram (1 kg)', price: 1000 },
      { unitName: 'Half Kilogram (0.5 kg)', price: 550 },
    ],
  },
];

export const mockSalesHistory: SaleRecord[] = [
  {
    id: 'sale-001',
    invoiceNo: 'INV-2026-0089',
    customerName: 'Chief Bassey Effiong',
    customerPhone: '+234 803 456 7890',
    customerType: 'Wholesale',
    cashierName: 'Blessing Udoh (Till #1)',
    items: [
      { productName: 'Caprice Foreign Parboiled Rice (50kg)', sku: 'RIC-CAP-050', unit: '50kg Bag', quantity: 5, unitPrice: 65000, total: 325000 },
      { productName: 'Pure Red Palm Oil (Calabar Grade)', sku: 'POL-RED-025', unit: '25L Jerrycan', quantity: 2, unitPrice: 30000, total: 60000 },
    ],
    subtotal: 385000,
    discount: 0,
    tax: 0,
    grandTotal: 385000,
    amountPaid: 385000,
    changeDue: 0,
    paymentMethod: 'Bank Transfer',
    paymentDetails: 'Zenith Bank Direct Transfer Ref: ZN992381',
    status: 'Completed',
    dateTime: 'Today, 04:15 PM',
    notes: 'Wholesale shipment loaded onto Customer Toyota Hilux.',
  },
  {
    id: 'sale-002',
    invoiceNo: 'INV-2026-0088',
    customerName: 'Madam Grace Akpan',
    customerPhone: '+234 802 345 6789',
    customerType: 'Credit Customer',
    cashierName: 'Mercy Edet John (Owner)',
    items: [
      { productName: 'Fresh Farm Eggs (Grade A)', sku: 'EGG-LRG-001', unit: 'Crate (30 pcs)', quantity: 10, unitPrice: 4000, total: 40000 },
      { productName: 'Akamkpa Yellow Garri', sku: 'GAR-YEL-050', unit: '50kg Bag', quantity: 2, unitPrice: 45000, total: 90000 },
    ],
    subtotal: 130000,
    discount: 0,
    tax: 0,
    grandTotal: 130000,
    amountPaid: 0,
    changeDue: 0,
    paymentMethod: 'Store Credit',
    paymentDetails: 'Authorized 14-day trade credit agreement.',
    status: 'Credit Pending',
    dateTime: 'Today, 02:40 PM',
    notes: 'Approved by Mercy Edet John for 14-day credit term.',
  },
  {
    id: 'sale-003',
    invoiceNo: 'INV-2026-0087',
    customerName: 'Walk-in Retail Buyer',
    customerType: 'Walk-in',
    cashierName: 'Blessing Udoh (Till #1)',
    items: [
      { productName: 'Oron Special Red Crayfish', sku: 'CRY-ORN-BAG', unit: 'Paint Bucket', quantity: 2, unitPrice: 2400, total: 4800 },
      { productName: 'Pure Red Palm Oil (Calabar Grade)', sku: 'POL-RED-025', unit: '5 Litres', quantity: 1, unitPrice: 6500, total: 6500 },
    ],
    subtotal: 11300,
    discount: 300,
    tax: 0,
    grandTotal: 11000,
    amountPaid: 12000,
    changeDue: 1000,
    paymentMethod: 'Cash',
    paymentDetails: 'Cash paid at Register #1',
    status: 'Completed',
    dateTime: 'Today, 01:20 PM',
  },
  {
    id: 'sale-004',
    invoiceNo: 'INV-2026-0086',
    customerName: 'Etim Edem Fast Foods & Restaurant',
    customerPhone: '+234 814 555 1212',
    customerType: 'Wholesale',
    cashierName: 'Blessing Udoh (Till #1)',
    items: [
      { productName: 'Oloyin Brown Honey Beans', sku: 'BNS-OLO-050', unit: '50kg Bag', quantity: 3, unitPrice: 65000, total: 195000 },
      { productName: 'Fresh Farm Eggs (Grade A)', sku: 'EGG-LRG-001', unit: 'Crate (30 pcs)', quantity: 4, unitPrice: 4000, total: 16000 },
    ],
    subtotal: 211000,
    discount: 1000,
    tax: 0,
    grandTotal: 210000,
    amountPaid: 210000,
    changeDue: 0,
    paymentMethod: 'POS Card',
    paymentDetails: 'Moniepoint POS Terminal Ref: MP881920',
    status: 'Completed',
    dateTime: 'Today, 11:45 AM',
  },
  {
    id: 'sale-005',
    invoiceNo: 'INV-2026-0085',
    customerName: 'Elder Nsa Okon',
    customerPhone: '+234 708 999 4321',
    customerType: 'Credit Customer',
    cashierName: 'Blessing Udoh (Till #1)',
    items: [
      { productName: 'Akamkpa Yellow Garri', sku: 'GAR-YEL-050', unit: '50kg Bag', quantity: 1, unitPrice: 45000, total: 45000 },
      { productName: 'Pure Red Palm Oil (Calabar Grade)', sku: 'POL-RED-025', unit: '25L Jerrycan', quantity: 1, unitPrice: 30000, total: 30000 },
    ],
    subtotal: 75000,
    discount: 0,
    tax: 0,
    grandTotal: 75000,
    amountPaid: 35000,
    changeDue: 0,
    paymentMethod: 'Mixed Payment',
    paymentDetails: '₦35,000 Cash Deposit + ₦40,000 Balance on Credit',
    status: 'Partial',
    dateTime: 'Today, 10:10 AM',
  },
];

export const salesStatsSummary = {
  todaysSalesTotal: '₦485,000',
  todaysTransactionsCount: 34,
  averageSaleValue: '₦14,264',
  creditSalesTotal: '₦170,000',
  cashSalesTotal: '₦125,000',
  transferSalesTotal: '₦140,000',
  posCardSalesTotal: '₦50,000',
};
