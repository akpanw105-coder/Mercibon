export interface UnitConversionRule {
  unitName: string; // e.g., 'Paint Bucket', 'Mudu', 'Derica Cup', 'Piece'
  conversionFactorToBase: number; // e.g. 1 Bag = 12 Paint Buckets -> factor = 0.0833 (or base ratio)
  sellingPrice: number;
  isBaseUnit?: boolean;
}

export interface InventoryProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  brand: string;
  description: string;
  baseUnit: string; // e.g., '50kg Bag', '25L Jerrycan', 'Crate'
  availableQuantity: number; // In base units
  buyingPrice: number; // Cost per base unit
  sellingPrice: number; // Retail/Wholesale price per base unit
  reorderLevel: number;
  supplier: string;
  stockStatus: 'In Stock' | 'Low Stock' | 'Critical' | 'Out of Stock' | 'Reorder Soon';
  lastUpdated: string;
  imagePlaceholder: string;
  sellingUnits: UnitConversionRule[];
  notes?: string;
  inventoryValue: number;
}

export interface InventoryCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  productCount: number;
  totalStockQuantity: string;
  totalInventoryValue: number;
  iconName: string;
  accentColor: string;
}

export interface StockMovementRecord {
  id: string;
  date: string;
  productName: string;
  sku: string;
  movementType: 'Stock In' | 'Stock Out' | 'Sale' | 'Adjustment' | 'Damage' | 'Return';
  quantity: number;
  unit: string;
  reason: string;
  performedBy: string;
  referenceNo: string;
  badgeClass: string;
}

export const mockCategories: InventoryCategory[] = [
  {
    id: 'cat-eggs',
    name: 'Eggs (Poultry)',
    code: 'EGG',
    description: 'Fresh farm eggs, crates, half crates, and individual retail pieces',
    productCount: 4,
    totalStockQuantity: '145 Crates',
    totalInventoryValue: 580000,
    iconName: 'egg',
    accentColor: 'from-amber-500 to-yellow-600',
  },
  {
    id: 'cat-rice',
    name: 'Rice (Foreign & Local)',
    code: 'RIC',
    description: 'Caprice, Royal Stallion, Mama Gold, and Ogoja local rice varieties',
    productCount: 8,
    totalStockQuantity: '42 Bags',
    totalInventoryValue: 2730000,
    iconName: 'rice',
    accentColor: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'cat-beans',
    name: 'Beans (Oloyin & Iron)',
    code: 'BNS',
    description: 'Brown Oloyin honey beans, Iron beans, and white beans',
    productCount: 6,
    totalStockQuantity: '40 Bags',
    totalInventoryValue: 2600000,
    iconName: 'beans',
    accentColor: 'from-amber-700 to-orange-800',
  },
  {
    id: 'cat-garri',
    name: 'Garri (Yellow & White)',
    code: 'GAR',
    description: 'Akamkpa yellow garri, Ijebu white garri, and cassava flakes',
    productCount: 5,
    totalStockQuantity: '85 Bags',
    totalInventoryValue: 3825000,
    iconName: 'garri',
    accentColor: 'from-yellow-600 to-amber-700',
  },
  {
    id: 'cat-crayfish',
    name: 'Crayfish (Calabar Special)',
    code: 'CRY',
    description: 'Fresh Oron crayfish rolls, paint buckets, and ground crayfish bags',
    productCount: 4,
    totalStockQuantity: '28 Big Bags',
    totalInventoryValue: 1120000,
    iconName: 'crayfish',
    accentColor: 'from-rose-600 to-orange-600',
  },
  {
    id: 'cat-palmoil',
    name: 'Palm Oil (Pure Red)',
    code: 'POL',
    description: 'Pure Grade-A unadulterated red palm oil from Ogoja and Ikom mills',
    productCount: 5,
    totalStockQuantity: '62 Jerrycans (25L)',
    totalInventoryValue: 1860000,
    iconName: 'palmoil',
    accentColor: 'from-red-600 to-rose-700',
  },
  {
    id: 'cat-gnoil',
    name: 'Groundnut Oil (Refined)',
    code: 'GNO',
    description: 'Refined vegetable cooking oils, Kings, Devon King, and local press',
    productCount: 4,
    totalStockQuantity: '0 Jerrycans',
    totalInventoryValue: 0,
    iconName: 'gnoil',
    accentColor: 'from-yellow-500 to-amber-600',
  },
  {
    id: 'cat-others',
    name: 'Other Provisions & Seasoning',
    code: 'OTH',
    description: 'Salt, seasonings, sugar, tomato paste, and general store provisions',
    productCount: 12,
    totalStockQuantity: '520 Cartons',
    totalInventoryValue: 1450000,
    iconName: 'others',
    accentColor: 'from-blue-600 to-slate-700',
  },
];

export const mockProducts: InventoryProduct[] = [
  {
    id: 'prod-001',
    name: 'Fresh Large Farm Eggs',
    sku: 'EGG-LRG-001',
    category: 'Eggs (Poultry)',
    brand: 'Calabar Poultry Farms',
    description: 'Grade-A extra large fresh brown eggs carefully packed in sturdy paper crates.',
    baseUnit: 'Crate (30 pcs)',
    availableQuantity: 145,
    buyingPrice: 3200,
    sellingPrice: 4000,
    reorderLevel: 30,
    supplier: 'Calabar Agro Cooperative',
    stockStatus: 'In Stock',
    lastUpdated: 'Today, 09:15 AM',
    imagePlaceholder: '🥚',
    inventoryValue: 464000,
    notes: 'Keep in cool dry area. Stack maximum 5 crates high.',
    sellingUnits: [
      { unitName: 'Crate (30 pcs)', conversionFactorToBase: 1, sellingPrice: 4000, isBaseUnit: true },
      { unitName: 'Half Crate (15 pcs)', conversionFactorToBase: 0.5, sellingPrice: 2100 },
      { unitName: 'Piece (1 egg)', conversionFactorToBase: 0.0333, sellingPrice: 150 },
    ],
  },
  {
    id: 'prod-002',
    name: 'Akamkpa Yellow Garri (50kg)',
    sku: 'GAR-YEL-050',
    category: 'Garri (Yellow & White)',
    brand: 'Akamkpa Farmers',
    description: 'Premium fried palm-oil yellow garri, smooth texture, quick swelling grade.',
    baseUnit: '50kg Bag',
    availableQuantity: 85,
    buyingPrice: 38000,
    sellingPrice: 45000,
    reorderLevel: 20,
    supplier: 'Akamkpa Grain Suppliers',
    stockStatus: 'In Stock',
    lastUpdated: 'Yesterday, 04:30 PM',
    imagePlaceholder: '🌾',
    inventoryValue: 3230000,
    notes: 'Highly demanded by Calabar food vendors.',
    sellingUnits: [
      { unitName: '50kg Bag', conversionFactorToBase: 1, sellingPrice: 45000, isBaseUnit: true },
      { unitName: 'Paint Bucket (4L)', conversionFactorToBase: 0.0833, sellingPrice: 4200 },
      { unitName: 'Mudu', conversionFactorToBase: 0.0416, sellingPrice: 2200 },
      { unitName: 'Derica Cup', conversionFactorToBase: 0.0104, sellingPrice: 600 },
    ],
  },
  {
    id: 'prod-003',
    name: 'Caprice Foreign Parboiled Rice (50kg)',
    sku: 'RIC-CAP-050',
    category: 'Rice (Foreign & Local)',
    brand: 'Caprice Premium',
    description: 'Long grain double-polished parboiled foreign rice, stone-free guaranteed.',
    baseUnit: '50kg Bag',
    availableQuantity: 12,
    buyingPrice: 58000,
    sellingPrice: 65000,
    reorderLevel: 25,
    supplier: 'Ogoja Grain Wholesale Depot',
    stockStatus: 'Low Stock',
    lastUpdated: '4 days ago',
    imagePlaceholder: '🍚',
    inventoryValue: 696000,
    notes: 'Fast seller during weekend ceremonies.',
    sellingUnits: [
      { unitName: '50kg Bag', conversionFactorToBase: 1, sellingPrice: 65000, isBaseUnit: true },
      { unitName: 'Half Bag (25kg)', conversionFactorToBase: 0.5, sellingPrice: 33500 },
      { unitName: 'Paint Bucket (4L)', conversionFactorToBase: 0.0833, sellingPrice: 6000 },
      { unitName: 'Mudu', conversionFactorToBase: 0.0416, sellingPrice: 3200 },
      { unitName: 'Derica Cup', conversionFactorToBase: 0.0104, sellingPrice: 850 },
    ],
  },
  {
    id: 'prod-004',
    name: 'Oloyin Brown Honey Beans (50kg)',
    sku: 'BNS-OLO-050',
    category: 'Beans (Oloyin & Iron)',
    brand: 'Maiduguri Select',
    description: 'Naturally sweet brown honey beans, quick cooking and clean of dirt.',
    baseUnit: '50kg Bag',
    availableQuantity: 40,
    buyingPrice: 55000,
    sellingPrice: 65000,
    reorderLevel: 15,
    supplier: 'Northern Grains Ltd',
    stockStatus: 'In Stock',
    lastUpdated: '3 days ago',
    imagePlaceholder: '🫘',
    inventoryValue: 2200000,
    sellingUnits: [
      { unitName: '50kg Bag', conversionFactorToBase: 1, sellingPrice: 65000, isBaseUnit: true },
      { unitName: 'Half Bag (25kg)', conversionFactorToBase: 0.5, sellingPrice: 33500 },
      { unitName: 'Paint Bucket (4L)', conversionFactorToBase: 0.0833, sellingPrice: 6000 },
      { unitName: 'Mudu', conversionFactorToBase: 0.0416, sellingPrice: 3100 },
      { unitName: 'Derica Cup', conversionFactorToBase: 0.0104, sellingPrice: 800 },
    ],
  },
  {
    id: 'prod-005',
    name: 'Oron Special Dried Crayfish',
    sku: 'CRY-ORN-BAG',
    category: 'Crayfish (Calabar Special)',
    brand: 'Oron Marine Harvest',
    description: 'Sun-dried premium large red crayfish, clean, sand-free, rich aromatic flavor.',
    baseUnit: 'Big Bag (~50kg)',
    availableQuantity: 28,
    buyingPrice: 34000,
    sellingPrice: 40000,
    reorderLevel: 10,
    supplier: 'Oron Crayfish Merchants Union',
    stockStatus: 'In Stock',
    lastUpdated: '2 days ago',
    imagePlaceholder: '🦐',
    inventoryValue: 952000,
    sellingUnits: [
      { unitName: 'Big Bag', conversionFactorToBase: 1, sellingPrice: 40000, isBaseUnit: true },
      { unitName: 'Roll (10 buckets)', conversionFactorToBase: 0.5, sellingPrice: 21000 },
      { unitName: 'Half Roll (5 buckets)', conversionFactorToBase: 0.25, sellingPrice: 11000 },
      { unitName: 'Paint Bucket', conversionFactorToBase: 0.05, sellingPrice: 2400 },
      { unitName: 'Kilogram', conversionFactorToBase: 0.02, sellingPrice: 1000 },
    ],
  },
  {
    id: 'prod-006',
    name: 'Pure Red Palm Oil (25L Jerrycan)',
    sku: 'POL-RED-025',
    category: 'Palm Oil (Pure Red)',
    brand: 'Ikom Oil Mills',
    description: '100% pure thick red palm oil from Ikom oil palm estates, zero water dilution.',
    baseUnit: '25L Jerrycan',
    availableQuantity: 62,
    buyingPrice: 24000,
    sellingPrice: 30000,
    reorderLevel: 20,
    supplier: 'Ikom Palm Oil Cooperative',
    stockStatus: 'In Stock',
    lastUpdated: 'Today, 11:30 AM',
    imagePlaceholder: '🛢️',
    inventoryValue: 1488000,
    sellingUnits: [
      { unitName: '25L Jerrycan', conversionFactorToBase: 1, sellingPrice: 30000, isBaseUnit: true },
      { unitName: '10 Litres', conversionFactorToBase: 0.4, sellingPrice: 12500 },
      { unitName: '5 Litres', conversionFactorToBase: 0.2, sellingPrice: 6500 },
      { unitName: 'Litre', conversionFactorToBase: 0.04, sellingPrice: 1400 },
    ],
  },
  {
    id: 'prod-007',
    name: 'Refined Groundnut Cooking Oil (25L)',
    sku: 'GNO-REF-025',
    category: 'Groundnut Oil (Refined)',
    brand: 'Kings Pure Veg Oil',
    description: 'Triple refined cholesterol-free vegetable groundnut oil for frying and cooking.',
    baseUnit: '25L Jerrycan',
    availableQuantity: 0,
    buyingPrice: 39000,
    sellingPrice: 46000,
    reorderLevel: 15,
    supplier: 'Northern Oils & Grains Ltd',
    stockStatus: 'Out of Stock',
    lastUpdated: '10 days ago',
    imagePlaceholder: '🌻',
    inventoryValue: 0,
    notes: 'Awaiting stock delivery from Kano depot.',
    sellingUnits: [
      { unitName: '25L Jerrycan', conversionFactorToBase: 1, sellingPrice: 46000, isBaseUnit: true },
      { unitName: '10 Litres', conversionFactorToBase: 0.4, sellingPrice: 19000 },
      { unitName: '5 Litres', conversionFactorToBase: 0.2, sellingPrice: 9800 },
      { unitName: 'Litre', conversionFactorToBase: 0.04, sellingPrice: 2000 },
    ],
  },
  {
    id: 'prod-008',
    name: 'Ogoja Local Unpolished Rice (50kg)',
    sku: 'RIC-OGJ-050',
    category: 'Rice (Foreign & Local)',
    brand: 'Ogoja Farmers Choice',
    description: 'Nutritious local Ofada/Ogoja brown rice, stone-checked and sweet tasting.',
    baseUnit: '50kg Bag',
    availableQuantity: 5,
    buyingPrice: 42000,
    sellingPrice: 48000,
    reorderLevel: 10,
    supplier: 'Ogoja Rice Millers Union',
    stockStatus: 'Critical',
    lastUpdated: 'Yesterday, 02:00 PM',
    imagePlaceholder: '🌾',
    inventoryValue: 210000,
    notes: 'Urgent reorder required.',
    sellingUnits: [
      { unitName: '50kg Bag', conversionFactorToBase: 1, sellingPrice: 48000, isBaseUnit: true },
      { unitName: 'Half Bag (25kg)', conversionFactorToBase: 0.5, sellingPrice: 24800 },
      { unitName: 'Paint Bucket', conversionFactorToBase: 0.0833, sellingPrice: 4500 },
      { unitName: 'Mudu', conversionFactorToBase: 0.0416, sellingPrice: 2400 },
    ],
  },
];

export const mockStockMovements: StockMovementRecord[] = [
  {
    id: 'sm-001',
    date: 'Today, 04:15 PM',
    productName: 'Caprice Foreign Parboiled Rice (50kg)',
    sku: 'RIC-CAP-050',
    movementType: 'Sale',
    quantity: -5,
    unit: 'Bags',
    reason: 'Customer Purchase (Invoice #INV-2026-0089)',
    performedBy: 'Blessing Udoh (Cashier)',
    referenceNo: 'INV-2026-0089',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'sm-002',
    date: 'Today, 11:30 AM',
    productName: 'Pure Red Palm Oil (25L Jerrycan)',
    sku: 'POL-RED-025',
    movementType: 'Stock In',
    quantity: +50,
    unit: 'Jerrycans',
    reason: 'Supplier Delivery Intake (PO #PO-2026-044)',
    performedBy: 'Emmanuel Etim (Inventory Officer)',
    referenceNo: 'PO-2026-044',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  {
    id: 'sm-003',
    date: 'Yesterday, 05:20 PM',
    productName: 'Fresh Large Farm Eggs',
    sku: 'EGG-LRG-001',
    movementType: 'Damage',
    quantity: -2,
    unit: 'Crates',
    reason: 'Transport Crashing Damage during unloading',
    performedBy: 'Emmanuel Etim (Inventory Officer)',
    referenceNo: 'ADJ-2026-012',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  {
    id: 'sm-004',
    date: 'Yesterday, 02:10 PM',
    productName: 'Akamkpa Yellow Garri (50kg)',
    sku: 'GAR-YEL-050',
    movementType: 'Stock In',
    quantity: +40,
    unit: 'Bags',
    reason: 'Depot Restock Arrival',
    performedBy: 'Mercy Edet John (Owner)',
    referenceNo: 'PO-2026-042',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  {
    id: 'sm-005',
    date: '3 days ago',
    productName: 'Oloyin Brown Honey Beans (50kg)',
    sku: 'BNS-OLO-050',
    movementType: 'Adjustment',
    quantity: +1,
    unit: 'Bag',
    reason: 'Physical Audit Discrepancy Reconciliation',
    performedBy: 'Mercy Edet John (Owner)',
    referenceNo: 'AUD-2026-004',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  {
    id: 'sm-006',
    date: '4 days ago',
    productName: 'Refined Groundnut Cooking Oil (25L)',
    sku: 'GNO-REF-025',
    movementType: 'Stock Out',
    quantity: -15,
    unit: 'Jerrycans',
    reason: 'Complete stock depletion via wholesale orders',
    performedBy: 'Blessing Udoh (Cashier)',
    referenceNo: 'INV-2026-0072',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
  },
];
