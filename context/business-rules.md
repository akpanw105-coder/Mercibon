# Business Rules & Unit Conversions

## Nigerian Retail Trade Unit Conversions

### 1. Egg Trade
- **Base Unit**: Piece
- **Packaging Units**:
  - Crate = 30 Pieces
  - Half Crate = 15 Pieces
- **Business Logic**: Selling 1 Crate automatically decrements inventory by 30 pieces. Breakage write-offs recorded in individual pieces.

### 2. Palm Oil & Groundnut Oil
- **Base Unit**: Litre
- **Packaging Units**:
  - 25L Jerrican (Yellow/Blue Jerrycan) = 25 Litres
  - 10L Gallon = 10 Litres
  - 5L Gallon = 5 Litres
  - 1L Bottle = 1 Litre
- **Business Logic**: Wholesale purchases occur in 25L jerricans; retail sales occur in litres or smaller gallons. Stock is tracked in base litres.

### 3. Garri & Grains (Rice, Beans, Corn, Millet)
- **Base Unit**: Kilogram (Kg) or Mudu
- **Packaging Units**:
  - 50kg Bag = 50 Kg
  - 25kg Half Bag = 25 Kg
  - Paint Bucket (Approx 4kg - 4.5kg depending on grain density)
  - Mudu (Approx 1.2kg - 1.5kg)
- **Business Logic**: Bulk stock is bought in 50kg bags. Fractional sales decrement stock by equivalent weight or mudu count.

### 4. Crayfish & Dried Goods
- **Base Unit**: Roll / Kg
- **Packaging Units**:
  - Big Bag / Heap
  - Roll (10 Packs)
  - Half Roll
  - Single Pack
- **Business Logic**: Breakdown tracking prevents stock discrepancies during high-volume retail sales.

## Financial & Inventory Business Rules

### Credit Sales & Debtors
- Credit transactions require an existing or newly registered customer profile.
- Credit sales log an explicit due date, partial deposit, and outstanding balance.
- Automated debt aging categories: 0-14 days (Current), 15-30 days (Overdue), 30+ days (Critical).

### Stock Valuation & Costing
- Inventory cost calculated using Weighted Average Costing (WAC) as new purchases arrive.
- Profit calculated as `Selling Price - Weighted Unit Cost - Pro-rated Transaction Expenses`.

### Stock Adjustments & Write-offs
- Stock count discrepancies require a reason code (Damaged, Expired, Leaked, Theft, Personal Use).
- Write-offs decrement stock and record an operational loss in financial summaries.
