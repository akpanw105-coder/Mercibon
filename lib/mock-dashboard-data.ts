export interface SummaryMetric {
  id: string;
  title: string;
  value: string;
  subtext: string;
  change: string;
  isPositive: boolean;
  iconName: 'sales' | 'profit' | 'inventory' | 'cash' | 'bank' | 'credit' | 'lowstock' | 'expense';
  accentColor: string;
}

export interface CommodityItem {
  id: string;
  name: string;
  category: string;
  availableQuantity: number;
  unit: string;
  baseUnitsDetail?: string;
  estimatedValue: number;
  reorderLevel: number;
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lastRestocked: string;
  badgeColor: string;
}

export interface RecentSaleItem {
  id: string;
  invoiceNo: string;
  customerName: string;
  customerType: 'Retail' | 'Wholesale' | 'Credit Customer';
  itemsSummary: string;
  itemCount: number;
  totalAmount: number;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'Store Credit' | 'POS Card';
  dateTime: string;
  status: 'Paid' | 'Partial' | 'Credit';
}

export interface ActivityLogItem {
  id: string;
  user: string;
  role: string;
  action: string;
  target: string;
  timeAgo: string;
  type: 'sale' | 'stock' | 'expense' | 'customer' | 'system';
}

export interface LowStockAlertItem {
  id: string;
  name: string;
  currentStock: number;
  unit: string;
  reorderLevel: number;
  supplier: string;
  urgency: 'High' | 'Medium' | 'Critical';
}

export const summaryMetrics: SummaryMetric[] = [
  {
    id: '1',
    title: "Today's Sales",
    value: '₦485,000',
    subtext: '34 transactions today',
    change: '+14.2% vs yesterday',
    isPositive: true,
    iconName: 'sales',
    accentColor: 'from-emerald-500 to-teal-600',
  },
  {
    id: '2',
    title: "Today's Profit (Mock)",
    value: '₦92,500',
    subtext: 'Estimated gross margin: 19.1%',
    change: '+8.5% this week',
    isPositive: true,
    iconName: 'profit',
    accentColor: 'from-teal-600 to-emerald-700',
  },
  {
    id: '3',
    title: 'Inventory Value',
    value: '₦18,450,000',
    subtext: '48 total catalog items',
    change: 'Weighted WAC valuation',
    isPositive: true,
    iconName: 'inventory',
    accentColor: 'from-slate-800 to-slate-900',
  },
  {
    id: '4',
    title: 'Cash Available (Till)',
    value: '₦1,240,000',
    subtext: 'Main till at Etim Edem Park',
    change: 'Reconciled 04:30 PM',
    isPositive: true,
    iconName: 'cash',
    accentColor: 'from-amber-600 to-amber-700',
  },
  {
    id: '5',
    title: 'Bank Balance',
    value: '₦5,800,000',
    subtext: 'First Bank & Zenith Accounts',
    change: 'Verified live sync',
    isPositive: true,
    iconName: 'bank',
    accentColor: 'from-blue-600 to-indigo-700',
  },
  {
    id: '6',
    title: 'Outstanding Credit (Debtors)',
    value: '₦650,000',
    subtext: '12 wholesale credit accounts',
    change: '3 accounts overdue (>15d)',
    isPositive: false,
    iconName: 'credit',
    accentColor: 'from-rose-600 to-red-700',
  },
  {
    id: '7',
    title: 'Low Stock Products',
    value: '4 Items',
    subtext: 'Requires immediate reorder',
    change: '1 item completely out',
    isPositive: false,
    iconName: 'lowstock',
    accentColor: 'from-amber-500 to-orange-600',
  },
  {
    id: '8',
    title: 'Pending Expenses',
    value: '₦35,000',
    subtext: '2 pending manager approvals',
    change: 'Due within 3 days',
    isPositive: false,
    iconName: 'expense',
    accentColor: 'from-purple-600 to-indigo-700',
  },
];

export const commodityCards: CommodityItem[] = [
  {
    id: 'c1',
    name: 'Eggs (Fresh Crates)',
    category: 'Poultry',
    availableQuantity: 145,
    unit: 'Crates',
    baseUnitsDetail: '4,350 total pieces (30 pcs/crate)',
    estimatedValue: 580000,
    reorderLevel: 30,
    stockStatus: 'In Stock',
    lastRestocked: 'Today, 09:15 AM',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'c2',
    name: 'Garri (Yellow & White)',
    category: 'Grains & Tubers',
    availableQuantity: 85,
    unit: 'Bags (50kg)',
    baseUnitsDetail: '4,250 kg total bulk weight',
    estimatedValue: 3825000,
    reorderLevel: 20,
    stockStatus: 'In Stock',
    lastRestocked: 'Yesterday',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'c3',
    name: 'Rice (Foreign & Local 50kg)',
    category: 'Grains',
    availableQuantity: 12,
    unit: 'Bags (50kg)',
    baseUnitsDetail: '600 kg remaining (Reorder warning)',
    estimatedValue: 780000,
    reorderLevel: 25,
    stockStatus: 'Low Stock',
    lastRestocked: '4 days ago',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  {
    id: 'c4',
    name: 'Beans (Oloyin & Iron)',
    category: 'Legumes',
    availableQuantity: 40,
    unit: 'Bags (50kg)',
    baseUnitsDetail: '2,000 kg total bulk weight',
    estimatedValue: 2600000,
    reorderLevel: 15,
    stockStatus: 'In Stock',
    lastRestocked: '3 days ago',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'c5',
    name: 'Crayfish (Calabar Special)',
    category: 'Seafood & Spices',
    availableQuantity: 28,
    unit: 'Big Bags',
    baseUnitsDetail: '28 big bags (~140 paint buckets)',
    estimatedValue: 1120000,
    reorderLevel: 10,
    stockStatus: 'In Stock',
    lastRestocked: '2 days ago',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'c6',
    name: 'Palm Oil (Pure Red)',
    category: 'Oils & Liquids',
    availableQuantity: 62,
    unit: 'Jerrycans (25L)',
    baseUnitsDetail: '1,550 Litres total volume',
    estimatedValue: 1860000,
    reorderLevel: 20,
    stockStatus: 'In Stock',
    lastRestocked: 'Today, 11:30 AM',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'c7',
    name: 'Groundnut Oil (Refined)',
    category: 'Oils & Liquids',
    availableQuantity: 0,
    unit: 'Jerrycans (25L)',
    baseUnitsDetail: '0 Litres available in depot',
    estimatedValue: 0,
    reorderLevel: 15,
    stockStatus: 'Out of Stock',
    lastRestocked: '10 days ago',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
  },
];

export const recentSales: RecentSaleItem[] = [
  {
    id: 's1',
    invoiceNo: 'INV-2026-0089',
    customerName: 'Chief Bassey Effiong',
    customerType: 'Wholesale',
    itemsSummary: '5 Bags Foreign Rice (50kg), 2 Jerricans Palm Oil',
    itemCount: 7,
    totalAmount: 385000,
    paymentMethod: 'Bank Transfer',
    dateTime: 'Today, 04:15 PM',
    status: 'Paid',
  },
  {
    id: 's2',
    invoiceNo: 'INV-2026-0088',
    customerName: 'Madam Grace Akpan',
    customerType: 'Credit Customer',
    itemsSummary: '10 Crates Eggs, 2 Bags Yellow Garri',
    itemCount: 12,
    totalAmount: 130000,
    paymentMethod: 'Store Credit',
    dateTime: 'Today, 02:40 PM',
    status: 'Credit',
  },
  {
    id: 's3',
    invoiceNo: 'INV-2026-0087',
    customerName: 'Walk-in Retail Buyer',
    customerType: 'Retail',
    itemsSummary: '2 Paint Buckets Crayfish, 5 Litres Palm Oil',
    itemCount: 3,
    totalAmount: 34500,
    paymentMethod: 'Cash',
    dateTime: 'Today, 01:20 PM',
    status: 'Paid',
  },
  {
    id: 's4',
    invoiceNo: 'INV-2026-0086',
    customerName: 'Etim Edem Restaurant',
    customerType: 'Wholesale',
    itemsSummary: '3 Bags Oloyin Beans (50kg), 4 Crates Eggs',
    itemCount: 7,
    totalAmount: 211000,
    paymentMethod: 'POS Card',
    dateTime: 'Today, 11:45 AM',
    status: 'Paid',
  },
  {
    id: 's5',
    invoiceNo: 'INV-2026-0085',
    customerName: 'Elder Nsa Okon',
    customerType: 'Credit Customer',
    itemsSummary: '1 Bag White Garri (50kg), 1 Jerrican Palm Oil',
    itemCount: 2,
    totalAmount: 75000,
    paymentMethod: 'Bank Transfer',
    dateTime: 'Today, 10:10 AM',
    status: 'Partial',
  },
];

export const recentActivities: ActivityLogItem[] = [
  {
    id: 'a1',
    user: 'Mercy Edet John',
    role: 'Owner',
    action: 'Approved Wholesale Credit Sale',
    target: 'INV-2026-0088 (Madam Grace Akpan)',
    timeAgo: '25 mins ago',
    type: 'sale',
  },
  {
    id: 'a2',
    user: 'Emmanuel Etim',
    role: 'Inventory Officer',
    action: 'Received Stock Batch',
    target: '50 Jerricans Pure Red Palm Oil from Ogoja Mills',
    timeAgo: '1 hour ago',
    type: 'stock',
  },
  {
    id: 'a3',
    user: 'Blessing Udoh',
    role: 'Sales Cashier',
    action: 'Recorded Expense',
    target: '₦12,000 Generator Fuel (Etim Edem Depot)',
    timeAgo: '2 hours ago',
    type: 'expense',
  },
  {
    id: 'a4',
    user: 'Mercy Edet John',
    role: 'Owner',
    action: 'Registered New Debt Account',
    target: 'Customer: Calabar Fast Foods Ltd',
    timeAgo: '4 hours ago',
    type: 'customer',
  },
  {
    id: 'a5',
    user: 'Emmanuel Etim',
    role: 'Inventory Officer',
    action: 'Adjusted Price Listing',
    target: 'Egg Crate selling price updated to ₦4,000/crate',
    timeAgo: 'Yesterday',
    type: 'system',
  },
];

export const lowStockAlerts: LowStockAlertItem[] = [
  {
    id: 'l1',
    name: 'Groundnut Oil (25L Jerrycan)',
    currentStock: 0,
    unit: 'Jerrycans',
    reorderLevel: 15,
    supplier: 'Northern Oils & Grains Ltd',
    urgency: 'Critical',
  },
  {
    id: 'l2',
    name: 'Foreign Rice (50kg Bag)',
    currentStock: 12,
    unit: 'Bags',
    reorderLevel: 25,
    supplier: 'Ogoja Grain Wholesale Depot',
    urgency: 'High',
  },
  {
    id: 'l3',
    name: 'White Garri (50kg Bag)',
    currentStock: 18,
    unit: 'Bags',
    reorderLevel: 20,
    supplier: 'Akamkpa Farmers Cooperative',
    urgency: 'Medium',
  },
  {
    id: 'l4',
    name: 'Crayfish Paint Buckets',
    currentStock: 8,
    unit: 'Paint Buckets',
    reorderLevel: 15,
    supplier: 'Oron Crayfish Dealers Association',
    urgency: 'Medium',
  },
];

export const expenseSnapshot = {
  today: 24500,
  thisWeek: 168000,
  thisMonth: 640000,
  largestExpense: {
    description: 'Depot Generator Diesel & Maintenance',
    amount: 85000,
    date: '28 July 2026',
    category: 'Utilities & Fuel',
  },
};

export const staffSnapshot = {
  totalStaff: 8,
  activeNow: 5,
  roles: [
    { name: 'Sales Cashiers', count: 4, active: 3 },
    { name: 'Inventory Officers', count: 2, active: 1 },
    { name: 'Administrators & Owner', count: 2, active: 1 },
  ],
  ownerName: 'Mercy Edet John',
  location: 'Etim Edem Park, Calabar',
};

export const salesTrendData = [
  { label: 'Mon', sales: 320000, profit: 61000 },
  { label: 'Tue', sales: 410000, profit: 78000 },
  { label: 'Wed', sales: 390000, profit: 74000 },
  { label: 'Thu', sales: 520000, profit: 99000 },
  { label: 'Fri', sales: 485000, profit: 92500 },
  { label: 'Sat', sales: 610000, profit: 118000 },
  { label: 'Sun', sales: 240000, profit: 46000 },
];
