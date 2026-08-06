# Data Model Specification (Entities & Interfaces)

## 1. Product & Inventory Entities

### Product
- `id`: string (UUID)
- `name`: string (e.g., "Mama Gold Rice", "Foreign Eggs", "Red Palm Oil")
- `code`: string (SKU / Barcode)
- `category_id`: string
- `base_unit`: string (e.g., "Piece", "Kg", "Litre")
- `cost_price_base`: number (NGN)
- `selling_price_base`: number (NGN)
- `current_stock_base`: number
- `reorder_level_base`: number
- `image_url`?: string
- `created_at`: string (ISO)
- `updated_at`: string (ISO)

### UnitConversion
- `id`: string
- `product_id`: string
- `unit_name`: string (e.g., "Crate", "50kg Bag", "25L Jerrican", "Paint Bucket", "Mudu")
- `conversion_factor`: number (Multiplier relative to base_unit)
- `selling_price`: number (NGN)
- `is_default_selling_unit`: boolean

### StockMovement
- `id`: string
- `product_id`: string
- `type`: 'PURCHASE_INTAKE' | 'SALE' | 'ADJUSTMENT' | 'DAMAGE_WRITEOFF' | 'RETURN'
- `quantity_delta_base`: number
- `reason`?: string
- `created_by_staff_id`: string
- `created_at`: string (ISO)

## 2. Sales & Customer Entities

### Sale
- `id`: string
- `invoice_number`: string (e.g., "INV-2026-0089")
- `customer_id`?: string
- `total_amount`: number (NGN)
- `discount_amount`: number (NGN)
- `net_amount`: number (NGN)
- `amount_paid`: number (NGN)
- `balance_due`: number (NGN)
- `payment_method`: 'CASH' | 'BANK_TRANSFER' | 'CREDIT' | 'SPLIT'
- `status`: 'COMPLETED' | 'PARTIAL_CREDIT' | 'FULL_CREDIT' | 'CANCELLED'
- `sold_by_staff_id`: string
- `created_at`: string (ISO)

### SaleItem
- `id`: string
- `sale_id`: string
- `product_id`: string
- `unit_name`: string
- `quantity`: number
- `unit_price`: number (NGN)
- `subtotal`: number (NGN)

### Customer
- `id`: string
- `name`: string
- `phone`: string
- `address`?: string
- `credit_limit`: number (NGN)
- `current_credit_balance`: number (NGN)
- `created_at`: string (ISO)

## 3. Purchasing & Supplier Entities

### Supplier
- `id`: string
- `company_name`: string
- `contact_person`: string
- `phone`: string
- `outstanding_balance`: number (NGN)

### Purchase
- `id`: string
- `purchase_number`: string
- `supplier_id`: string
- `total_amount`: number (NGN)
- `amount_paid`: number (NGN)
- `status`: 'RECEIVED' | 'PENDING' | 'CANCELLED'
- `received_at`: string (ISO)

## 4. Expenses & Staff Entities

### Expense
- `id`: string
- `category`: 'TRANSPORT' | 'POWER_FUEL' | 'SHOP_RENT' | 'LOGISTICS' | 'OTHER'
- `amount`: number (NGN)
- `description`: string
- `logged_by_staff_id`: string
- `created_at`: string (ISO)

### Staff
- `id`: string
- `name`: string
- `phone`: string
- `role`: 'OWNER' | 'ADMIN' | 'STORE_MANAGER' | 'CASHIER' | 'INVENTORY_OFFICER'
- `active`: boolean
