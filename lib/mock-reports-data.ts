export interface ReportMetric {
  label: string;
  value: string;
  rawValue?: number;
  change?: string;
  isPositive?: boolean;
  subtext?: string;
}

export interface NigerianCommodityAnalytics {
  id: string;
  name: string;
  category: string;
  unit: string;
  unitsSold: number;
  revenueGenerated: number;
  currentStock: number;
  purchaseCost: number;
  estimatedProfit: number;
  marginPercentage: number;
}

export interface SalesReportItem {
  id: string;
  invoiceNo: string;
  date: string;
  customerName: string;
  customerType: 'Retail' | 'Wholesale' | 'Key Account';
  itemsCount: number;
  totalAmount: number;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'POS Card' | 'Store Credit';
  cashier: string;
  status: 'Completed' | 'Refunded' | 'Partial Paid';
}

export interface InventoryReportItem {
  id: string;
  sku: string;
  productName: string;
  category: string;
  stockInHand: number;
  tradeUnit: string;
  unitCostPrice: number;
  unitSellingPrice: number;
  totalValuation: number;
  reorderLevel: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  turnoverRate: string;
}

export interface CustomerReportItem {
  id: string;
  customerName: string;
  phone: string;
  type: 'Wholesale' | 'Retail' | 'Distributor';
  totalPurchases: number;
  totalSpent: number;
  creditBalance: number;
  lastPurchaseDate: string;
  spendingRank: number;
}

export interface SupplierReportItem {
  id: string;
  supplierName: string;
  contactPerson: string;
  phone: string;
  city: string;
  totalOrders: number;
  totalPurchaseAmount: number;
  outstandingBalance: number;
  deliveryPerformance: number; // percentage e.g. 98%
  rating: 'Excellent' | 'Good' | 'Average' | 'Poor';
}

export interface PurchaseReportItem {
  id: string;
  poNumber: string;
  date: string;
  supplierName: string;
  itemsOrdered: number;
  totalCost: number;
  paymentStatus: 'Paid' | 'Pending' | 'Partial';
  deliveryStatus: 'Received' | 'In Transit' | 'Pending';
  grnNumber?: string;
}

export interface FinanceReportItem {
  month: string;
  salesRevenue: number;
  otherIncome: number;
  cogs: number;
  operatingExpenses: number;
  netProfit: number;
  cashInHand: number;
  bankBalance: number;
}

export interface ProductProfitabilityItem {
  id: string;
  productName: string;
  category: string;
  unitsSold: number;
  avgCostPrice: number;
  avgSellingPrice: number;
  totalRevenue: number;
  totalCost: number;
  grossProfit: number;
  marginPercent: number;
  profitRank: 'High' | 'Medium' | 'Low' | 'Negative';
}

export interface BusinessInsight {
  id: string;
  title: string;
  value: string;
  description: string;
  category: 'Sales' | 'Inventory' | 'Finance' | 'Customer' | 'Supplier';
  trend: 'positive' | 'negative' | 'neutral';
  badge: string;
}

// -------------------------------------------------------------
// MOCK DATA COLLECTION
// -------------------------------------------------------------

export const mockDashboardMetrics = {
  todaysSales: 1785000,
  weeklySales: 11450000,
  monthlySales: 48920000,
  totalRevenue: 48920000,
  grossProfit: 14676000,
  netProfit: 10426000,
  inventoryValue: 28450000,
  totalPurchases: 32500000,
  outstandingCustomerCredit: 4250000,
  outstandingSupplierPayables: 3100000,
  fastMovingCount: 14,
  slowMovingCount: 6,
  lowStockCount: 5,
};

export const mockNigerianCommodities: NigerianCommodityAnalytics[] = [
  {
    id: 'COMM-001',
    name: 'Fresh Farm Eggs (Jumbo Size)',
    category: 'Poultry & Eggs',
    unit: 'Crate (30 Eggs)',
    unitsSold: 420,
    revenueGenerated: 1680000,
    currentStock: 85,
    purchaseCost: 1344000,
    estimatedProfit: 336000,
    marginPercentage: 20.0,
  },
  {
    id: 'COMM-002',
    name: 'Fresh Farm Eggs (Medium Size)',
    category: 'Poultry & Eggs',
    unit: 'Half Crate (15 Eggs)',
    unitsSold: 310,
    revenueGenerated: 682000,
    currentStock: 40,
    purchaseCost: 527000,
    estimatedProfit: 155000,
    marginPercentage: 22.7,
  },
  {
    id: 'COMM-003',
    name: 'Ijebu White Garri',
    category: 'Grains & Tubers',
    unit: '50kg Sack',
    unitsSold: 185,
    revenueGenerated: 7770000,
    currentStock: 32,
    purchaseCost: 6290000,
    estimatedProfit: 1480000,
    marginPercentage: 19.0,
  },
  {
    id: 'COMM-004',
    name: 'Royal Stallion Parboiled Rice',
    category: 'Grains & Tubers',
    unit: '50kg Bag',
    unitsSold: 240,
    revenueGenerated: 18720000,
    currentStock: 65,
    purchaseCost: 15600000,
    estimatedProfit: 3120000,
    marginPercentage: 16.7,
  },
  {
    id: 'COMM-005',
    name: 'Sweet Oloyin Brown Beans',
    category: 'Grains & Tubers',
    unit: '50kg Bag',
    unitsSold: 110,
    revenueGenerated: 7150000,
    currentStock: 18,
    purchaseCost: 5720000,
    estimatedProfit: 1430000,
    marginPercentage: 20.0,
  },
  {
    id: 'COMM-006',
    name: 'Pure Red Palm Oil (Ikom Fresh)',
    category: 'Edible Oils',
    unit: '25 Litre Jerrycan',
    unitsSold: 145,
    revenueGenerated: 4640000,
    currentStock: 28,
    purchaseCost: 3770000,
    estimatedProfit: 870000,
    marginPercentage: 18.75,
  },
  {
    id: 'COMM-007',
    name: 'Kings Groundnut Vegetable Oil',
    category: 'Edible Oils',
    unit: '25 Litre Jerrycan',
    unitsSold: 95,
    revenueGenerated: 3990000,
    currentStock: 15,
    purchaseCost: 3325000,
    estimatedProfit: 665000,
    marginPercentage: 16.67,
  },
  {
    id: 'COMM-008',
    name: 'Oron River Dried Crayfish',
    category: 'Spices & Seafood',
    unit: '50kg Large Sack',
    unitsSold: 62,
    revenueGenerated: 4340000,
    currentStock: 12,
    purchaseCost: 3410000,
    estimatedProfit: 930000,
    marginPercentage: 21.43,
  },
];

export const mockSalesReports: SalesReportItem[] = [
  {
    id: 'SAL-001',
    invoiceNo: 'INV-2026-0891',
    date: '2026-08-02 11:30 AM',
    customerName: 'Calabar Bakery & Confectioneries',
    customerType: 'Key Account',
    itemsCount: 4,
    totalAmount: 1450000,
    paymentMethod: 'Bank Transfer',
    cashier: 'Grace Etim',
    status: 'Completed',
  },
  {
    id: 'SAL-002',
    invoiceNo: 'INV-2026-0892',
    date: '2026-08-02 10:45 AM',
    customerName: 'Madam Philomena Okon',
    customerType: 'Retail',
    itemsCount: 2,
    totalAmount: 48000,
    paymentMethod: 'Cash',
    cashier: 'Grace Etim',
    status: 'Completed',
  },
  {
    id: 'SAL-003',
    invoiceNo: 'INV-2026-0893',
    date: '2026-08-02 10:15 AM',
    customerName: 'Chief Bassey Edet',
    customerType: 'Wholesale',
    itemsCount: 8,
    totalAmount: 780000,
    paymentMethod: 'POS Card',
    cashier: 'Mercy Edet John',
    status: 'Completed',
  },
  {
    id: 'SAL-004',
    invoiceNo: 'INV-2026-0894',
    date: '2026-08-01 04:20 PM',
    customerName: 'Ekaette Fast Food & Restaurant',
    customerType: 'Key Account',
    itemsCount: 5,
    totalAmount: 520000,
    paymentMethod: 'Store Credit',
    cashier: 'Grace Etim',
    status: 'Partial Paid',
  },
  {
    id: 'SAL-005',
    invoiceNo: 'INV-2026-0895',
    date: '2026-08-01 02:10 PM',
    customerName: 'Uncle Joe Catering Services',
    customerType: 'Wholesale',
    itemsCount: 3,
    totalAmount: 310000,
    paymentMethod: 'Bank Transfer',
    cashier: 'Mercy Edet John',
    status: 'Completed',
  },
  {
    id: 'SAL-006',
    invoiceNo: 'INV-2026-0896',
    date: '2026-07-31 05:00 PM',
    customerName: 'Peace Supermarket Depot',
    customerType: 'Wholesale',
    itemsCount: 12,
    totalAmount: 2150000,
    paymentMethod: 'Bank Transfer',
    cashier: 'Grace Etim',
    status: 'Completed',
  },
];

export const mockInventoryReports: InventoryReportItem[] = [
  {
    id: 'INV-P1',
    sku: 'RICE-STALLION-50KG',
    productName: 'Royal Stallion Parboiled Rice (50kg)',
    category: 'Grains & Rice',
    stockInHand: 65,
    tradeUnit: '50kg Bag',
    unitCostPrice: 65000,
    unitSellingPrice: 78000,
    totalValuation: 4225000,
    reorderLevel: 20,
    status: 'In Stock',
    turnoverRate: 'High (4.8x/mo)',
  },
  {
    id: 'INV-P2',
    sku: 'GARRI-IJEBU-50KG',
    productName: 'Ijebu White Garri (50kg Bag)',
    category: 'Grains & Rice',
    stockInHand: 32,
    tradeUnit: '50kg Sack',
    unitCostPrice: 34000,
    unitSellingPrice: 42000,
    totalValuation: 1088000,
    reorderLevel: 15,
    status: 'In Stock',
    turnoverRate: 'High (5.2x/mo)',
  },
  {
    id: 'INV-P3',
    sku: 'EGGS-FARM-CRATE',
    productName: 'Fresh Farm Eggs (Jumbo Crate)',
    category: 'Poultry & Eggs',
    stockInHand: 12,
    tradeUnit: 'Crate (30 Eggs)',
    unitCostPrice: 3200,
    unitSellingPrice: 4000,
    totalValuation: 38400,
    reorderLevel: 25,
    status: 'Low Stock',
    turnoverRate: 'Very High (8.1x/mo)',
  },
  {
    id: 'INV-P4',
    sku: 'PALM-OIL-IKOM-25L',
    productName: 'Pure Red Palm Oil (25L Jerrycan)',
    category: 'Edible Oils',
    stockInHand: 28,
    tradeUnit: '25L Jerrycan',
    unitCostPrice: 26000,
    unitSellingPrice: 32000,
    totalValuation: 728000,
    reorderLevel: 10,
    status: 'In Stock',
    turnoverRate: 'Medium (2.5x/mo)',
  },
  {
    id: 'INV-P5',
    sku: 'CRAYFISH-ORON-50KG',
    productName: 'Oron River Dried Crayfish (50kg Sack)',
    category: 'Seafood & Spices',
    stockInHand: 4,
    tradeUnit: '50kg Sack',
    unitCostPrice: 55000,
    unitSellingPrice: 70000,
    totalValuation: 220000,
    reorderLevel: 10,
    status: 'Low Stock',
    turnoverRate: 'High (3.9x/mo)',
  },
  {
    id: 'INV-P6',
    sku: 'FLOUR-BUA-50KG',
    productName: 'BUA All-Purpose Wheat Flour (50kg)',
    category: 'Baking Supplies',
    stockInHand: 0,
    tradeUnit: '50kg Bag',
    unitCostPrice: 48000,
    unitSellingPrice: 56000,
    totalValuation: 0,
    reorderLevel: 15,
    status: 'Out of Stock',
    turnoverRate: 'High (4.1x/mo)',
  },
];

export const mockCustomerReports: CustomerReportItem[] = [
  {
    id: 'CUST-001',
    customerName: 'Calabar Bakery & Confectioneries',
    phone: '0803 123 4567',
    type: 'Wholesale',
    totalPurchases: 28,
    totalSpent: 12450000,
    creditBalance: 850000,
    lastPurchaseDate: '2026-08-02',
    spendingRank: 1,
  },
  {
    id: 'CUST-002',
    customerName: 'Ekaette Fast Food & Restaurant',
    phone: '0812 987 6543',
    type: 'Distributor',
    totalPurchases: 19,
    totalSpent: 8900000,
    creditBalance: 1200000,
    lastPurchaseDate: '2026-08-01',
    spendingRank: 2,
  },
  {
    id: 'CUST-003',
    customerName: 'Peace Supermarket Depot',
    phone: '0706 444 1122',
    type: 'Wholesale',
    totalPurchases: 15,
    totalSpent: 6780000,
    creditBalance: 0,
    lastPurchaseDate: '2026-07-31',
    spendingRank: 3,
  },
  {
    id: 'CUST-004',
    customerName: 'Chief Bassey Edet',
    phone: '0805 777 8899',
    type: 'Wholesale',
    totalPurchases: 12,
    totalSpent: 4500000,
    creditBalance: 450000,
    lastPurchaseDate: '2026-08-02',
    spendingRank: 4,
  },
  {
    id: 'CUST-005',
    customerName: 'Uncle Joe Catering Services',
    phone: '0818 333 9900',
    type: 'Wholesale',
    totalPurchases: 9,
    totalSpent: 3120000,
    creditBalance: 250000,
    lastPurchaseDate: '2026-08-01',
    spendingRank: 5,
  },
];

export const mockSupplierReports: SupplierReportItem[] = [
  {
    id: 'SUPP-001',
    supplierName: 'Dangote Sugar & Flour Mills Depot',
    contactPerson: 'Alhaji Ibrahim Danladi',
    phone: '0802 334 5566',
    city: 'Lagos / Calabar Depot',
    totalOrders: 18,
    totalPurchaseAmount: 14500000,
    outstandingBalance: 1200000,
    deliveryPerformance: 98,
    rating: 'Excellent',
  },
  {
    id: 'SUPP-002',
    supplierName: 'BUA Foods Plc Regional Depot',
    contactPerson: 'Mr. Nsikak Udo',
    phone: '0813 555 7788',
    city: 'Port Harcourt',
    totalOrders: 14,
    totalPurchaseAmount: 9800000,
    outstandingBalance: 850000,
    deliveryPerformance: 94,
    rating: 'Good',
  },
  {
    id: 'SUPP-003',
    supplierName: 'Stallion Rice Nigeria Ltd',
    contactPerson: 'Chief Obinna Okeke',
    phone: '0703 111 2233',
    city: 'Onitsha / Calabar',
    totalOrders: 12,
    totalPurchaseAmount: 11200000,
    outstandingBalance: 600000,
    deliveryPerformance: 96,
    rating: 'Excellent',
  },
  {
    id: 'SUPP-004',
    supplierName: 'Ikom Palm Oil Cooperative Association',
    contactPerson: 'Elder Joseph Asuquo',
    phone: '0806 888 9900',
    city: 'Ikom, Cross River',
    totalOrders: 22,
    totalPurchaseAmount: 6400000,
    outstandingBalance: 450000,
    deliveryPerformance: 91,
    rating: 'Good',
  },
];

export const mockPurchaseReports: PurchaseReportItem[] = [
  {
    id: 'PUR-001',
    poNumber: 'PO-2026-058',
    date: '2026-08-01',
    supplierName: 'Dangote Sugar & Flour Mills Depot',
    itemsOrdered: 100,
    totalCost: 4800000,
    paymentStatus: 'Partial',
    deliveryStatus: 'Received',
    grnNumber: 'GRN-2026-042',
  },
  {
    id: 'PUR-002',
    poNumber: 'PO-2026-057',
    date: '2026-07-29',
    supplierName: 'Stallion Rice Nigeria Ltd',
    itemsOrdered: 200,
    totalCost: 13000000,
    paymentStatus: 'Paid',
    deliveryStatus: 'Received',
    grnNumber: 'GRN-2026-041',
  },
  {
    id: 'PUR-003',
    poNumber: 'PO-2026-056',
    date: '2026-07-25',
    supplierName: 'Ikom Palm Oil Cooperative Association',
    itemsOrdered: 50,
    totalCost: 1300000,
    paymentStatus: 'Paid',
    deliveryStatus: 'Received',
    grnNumber: 'GRN-2026-040',
  },
  {
    id: 'PUR-004',
    poNumber: 'PO-2026-059',
    date: '2026-08-02',
    supplierName: 'BUA Foods Plc Regional Depot',
    itemsOrdered: 150,
    totalCost: 7200000,
    paymentStatus: 'Pending',
    deliveryStatus: 'In Transit',
  },
];

export const mockFinanceReports: FinanceReportItem[] = [
  {
    month: 'Jan 2026',
    salesRevenue: 38500000,
    otherIncome: 450000,
    cogs: 26950000,
    operatingExpenses: 3400000,
    netProfit: 8600000,
    cashInHand: 1200000,
    bankBalance: 14500000,
  },
  {
    month: 'Feb 2026',
    salesRevenue: 41200000,
    otherIncome: 500000,
    cogs: 28840000,
    operatingExpenses: 3650000,
    netProfit: 9210000,
    cashInHand: 1400000,
    bankBalance: 16800000,
  },
  {
    month: 'Mar 2026',
    salesRevenue: 44000000,
    otherIncome: 380000,
    cogs: 30800000,
    operatingExpenses: 3900000,
    netProfit: 9680000,
    cashInHand: 1550000,
    bankBalance: 18200000,
  },
  {
    month: 'Apr 2026',
    salesRevenue: 42500000,
    otherIncome: 620000,
    cogs: 29750000,
    operatingExpenses: 3750000,
    netProfit: 9620000,
    cashInHand: 1350000,
    bankBalance: 17900000,
  },
  {
    month: 'May 2026',
    salesRevenue: 46800000,
    otherIncome: 550000,
    cogs: 32760000,
    operatingExpenses: 4100000,
    netProfit: 10490000,
    cashInHand: 1650000,
    bankBalance: 19500000,
  },
  {
    month: 'Jun 2026',
    salesRevenue: 45200000,
    otherIncome: 480000,
    cogs: 31640000,
    operatingExpenses: 4000000,
    netProfit: 10040000,
    cashInHand: 1600000,
    bankBalance: 19100000,
  },
  {
    month: 'Jul 2026',
    salesRevenue: 48920000,
    otherIncome: 580000,
    cogs: 34244000,
    operatingExpenses: 4230000,
    netProfit: 11026000,
    cashInHand: 1845000,
    bankBalance: 20450000,
  },
];

export const mockProfitabilityItems: ProductProfitabilityItem[] = [
  {
    id: 'PROF-001',
    productName: 'Royal Stallion Rice (50kg Bag)',
    category: 'Grains & Rice',
    unitsSold: 240,
    avgCostPrice: 65000,
    avgSellingPrice: 78000,
    totalRevenue: 18720000,
    totalCost: 15600000,
    grossProfit: 3120000,
    marginPercent: 16.7,
    profitRank: 'High',
  },
  {
    id: 'PROF-002',
    productName: 'Ijebu White Garri (50kg Bag)',
    category: 'Grains & Rice',
    unitsSold: 185,
    avgCostPrice: 34000,
    avgSellingPrice: 42000,
    totalRevenue: 7770000,
    totalCost: 6290000,
    grossProfit: 1480000,
    marginPercent: 19.0,
    profitRank: 'High',
  },
  {
    id: 'PROF-003',
    productName: 'Fresh Farm Eggs (Jumbo Crate)',
    category: 'Poultry & Eggs',
    unitsSold: 420,
    avgCostPrice: 3200,
    avgSellingPrice: 4000,
    totalRevenue: 1680000,
    totalCost: 1344000,
    grossProfit: 336000,
    marginPercent: 20.0,
    profitRank: 'High',
  },
  {
    id: 'PROF-004',
    productName: 'Oron River Dried Crayfish (50kg Bag)',
    category: 'Seafood & Spices',
    unitsSold: 62,
    avgCostPrice: 55000,
    avgSellingPrice: 70000,
    totalRevenue: 4340000,
    totalCost: 3410000,
    grossProfit: 930000,
    marginPercent: 21.4,
    profitRank: 'High',
  },
  {
    id: 'PROF-005',
    productName: 'Pure Red Palm Oil (25L Jerrycan)',
    category: 'Edible Oils',
    unitsSold: 145,
    avgCostPrice: 26000,
    avgSellingPrice: 32000,
    totalRevenue: 4640000,
    totalCost: 3770000,
    grossProfit: 870000,
    marginPercent: 18.8,
    profitRank: 'Medium',
  },
  {
    id: 'PROF-006',
    productName: 'BUA All-Purpose Wheat Flour (50kg)',
    category: 'Baking Supplies',
    unitsSold: 90,
    avgCostPrice: 48000,
    avgSellingPrice: 56000,
    totalRevenue: 5040000,
    totalCost: 4320000,
    grossProfit: 720000,
    marginPercent: 14.3,
    profitRank: 'Medium',
  },
];

export const mockBusinessInsights: BusinessInsight[] = [
  {
    id: 'INS-01',
    title: 'Best Selling Commodity',
    value: 'Royal Stallion Parboiled Rice (50kg)',
    description: 'Generated ₦18.72M in sales volume (240 bags sold MTD), contributing 38% of store revenue.',
    category: 'Sales',
    trend: 'positive',
    badge: '#1 Revenue Leader',
  },
  {
    id: 'INS-02',
    title: 'Slowest Selling Commodity',
    value: 'Semovita 10kg Packs',
    description: 'Averaging only 2 units per week. Consider bunding with Wheat Flour to clear excess shelf space.',
    category: 'Inventory',
    trend: 'negative',
    badge: 'Slow Turnover',
  },
  {
    id: 'INS-03',
    title: 'Highest Revenue Category',
    value: 'Grains & Staple Foods',
    description: 'Total category revenue reached ₦26.49M, driven by high demand from commercial bakeries and wholesalers.',
    category: 'Sales',
    trend: 'positive',
    badge: 'Top Category',
  },
  {
    id: 'INS-04',
    title: 'Highest Expense Category',
    value: 'Staff Salaries & Payroll',
    description: 'Payroll accounts for ₦1.85M (43.7% of total operational OPEX), followed by Shop Extension Rent at ₦950k.',
    category: 'Finance',
    trend: 'neutral',
    badge: 'Major OPEX',
  },
  {
    id: 'INS-05',
    title: 'Most Profitable Key Account',
    value: 'Calabar Bakery & Confectioneries',
    description: 'Cumulative purchases of ₦12.45M MTD with prompt 7-day credit settlement record.',
    category: 'Customer',
    trend: 'positive',
    badge: 'VIP Account',
  },
  {
    id: 'INS-06',
    title: 'Fastest Growing Product',
    value: 'Fresh Farm Eggs (Jumbo Crates)',
    description: 'Sales volume grew by 34% compared to last month due to bulk breakfast buyer demand in Calabar South.',
    category: 'Inventory',
    trend: 'positive',
    badge: '+34% MoM Growth',
  },
  {
    id: 'INS-07',
    title: 'Supplier With Best Delivery Rate',
    value: 'Dangote Sugar & Flour Mills Depot',
    description: '98% on-time delivery rate with 0% damaged goods reported on Goods Received Notes (GRNs).',
    category: 'Supplier',
    trend: 'positive',
    badge: '98% Efficiency',
  },
  {
    id: 'INS-08',
    title: 'Highest Inventory Value Category',
    value: 'Grains & Rice Warehouse Stock',
    description: 'Valued at ₦16.8M sitting in Depot #1 warehouse, representing 59% of total physical stock assets.',
    category: 'Inventory',
    trend: 'neutral',
    badge: 'High Asset Value',
  },
];
