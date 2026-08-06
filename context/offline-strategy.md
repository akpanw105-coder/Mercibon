# Offline Strategy & Synchronization Engine

## Core Philosophy: Offline-First Reliability
In many Nigerian commercial centers, internet connectivity and electrical power can be intermittent. The Retail Business Management System (RBMS) operates on an **Offline-First Paradigm**:
- All critical business actions (making sales, logging expenses, recording customer payments, taking stock) occur locally first.
- Transactions are immediately committed to local persistent browser storage (IndexedDB) and UI state updates with zero latency.
- The system works 100% when internet is completely absent.

## Technical Architecture

### 1. Local Persistence (IndexedDB)
- Uses IndexedDB for client storage.
- Stores full copies of Products, Categories, Customer Debtors, Active Basket, and Pending Outbound Queue items.

### 2. Mutation Outbound Queue
- Every write action performed offline creates a queued mutation item:
  ```ts
  interface OfflineMutation {
    id: string;
    type: 'CREATE_SALE' | 'UPDATE_STOCK' | 'RECORD_DEBT_PAYMENT' | 'LOG_EXPENSE';
    payload: Record<string, any>;
    timestamp: number;
    retry_count: number;
    status: 'PENDING' | 'SYNCING' | 'FAILED';
  }
  ```

### 3. Background Sync & Connectivity Monitor
- A background worker monitors connectivity using `navigator.onLine` and ping health checks.
- When connection is restored:
  1. The queue processes items sequentially in FIFO order.
  2. Successful mutations are acknowledged by the server and purged from IndexedDB queue.
  3. UI displays a clear sync status banner: "Back Online — Synced 12 Pending Transactions".

### 4. Conflict Resolution Strategy
- **Sales & Money**: Timestamp-ordered append (every sale gets a unique server/client UUID).
- **Stock Counts**: Delta-based adjustment (`quantity_delta`) rather than absolute overwrite to prevent stock calculation drift across multiple staff devices.
- **Customer Debt Payments**: Atomic balance update logging.
