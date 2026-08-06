# Service Layer

The service layer will orchestrate application logic between the UI/hooks and
the repositories. It is intentionally empty in Phase 15 — this phase ships the
backend foundation only.

## Purpose (future phases)

- Coordinate multi-step operations (e.g. record a sale, decrement stock,
  update a customer credit balance).
- Enforce business rules from `context/business-rules.md` (unit conversions,
  weighted average costing, debt aging).
- Apply permission checks from `lib/permissions.ts`.
- Map repository `RepositoryResult` failures into `AppError` responses.
- Never talk to Supabase directly — always delegate to repositories.

## Conventions to follow when implementing

1. One service per module: `inventory-service.ts`, `sales-service.ts`,
   `customer-service.ts`, `supplier-service.ts`, `purchase-service.ts`,
   `expense-service.ts`, `staff-service.ts`, `finance-service.ts`.
2. Services return the shared `ServiceResult<T>` / `PaginatedResult<T>`
   contracts from `lib/responses.ts`.
3. Services must remain client/server agnostic where possible; server-only
   data access belongs in repositories.
