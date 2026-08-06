# Navigation Flow & Sitemap

## Main Application Sitemap

```
├── Dashboard (/)
│   ├── Sales Summary Widgets
│   ├── Low Stock & Expiry Alerts
│   ├── Outstanding Debtors Summary
│   └── Quick Action Shortcuts (New Sale, Add Stock, Record Expense)
│
├── Inventory (/inventory)
│   ├── Product Catalogue (/inventory/products)
│   ├── Categories (/inventory/categories)
│   ├── Multi-Unit Conversion Setup (/inventory/units)
│   ├── Stock Adjustment & Intake (/inventory/adjustments)
│   └── Low Stock & Reorder Alerts (/inventory/alerts)
│
├── Point of Sale & Checkout (/pos)
│   ├── Terminal / Checkout Grid (/pos/terminal)
│   ├── Active Basket & Price Override
│   ├── Payment Modal (Cash, Transfer, Credit)
│   └── Sales History & Receipts (/pos/history)
│
├── Customers & Debtors (/customers)
│   ├── Customer Directory (/customers/list)
│   ├── Credit Accounts & Debtors Log (/customers/debtors)
│   └── Customer Payment History (/customers/[id])
│
├── Suppliers & Purchases (/suppliers)
│   ├── Supplier Directory (/suppliers/list)
│   ├── Purchase Orders (/suppliers/orders)
│   └── Goods Received Ledger (/suppliers/intake)
│
├── Expenses (/expenses)
│   ├── Expense Logs (/expenses/list)
│   └── Expense Categories (/expenses/categories)
│
├── Reports & Analytics (/reports)
│   ├── Profit & Loss Statement (/reports/profit-loss)
│   ├── Sales Trends & Fast-Moving Items (/reports/sales)
│   └── Debtor Aging Report (/reports/debtors)
│
├── Staff & Roles (/staff)
│   ├── Staff Directory (/staff/list)
│   └── Role Permissions (/staff/roles)
│
└── Settings (/settings)
    ├── Business Profile & Currency (NGN ₦) (/settings/profile)
    ├── Tax & Discount Rules (/settings/tax)
    └── Offline & Data Sync (/settings/sync)
```
