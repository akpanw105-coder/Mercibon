-- =============================================================================
-- Mercibon Ventures RBMS — Phase 17 Module 4A: Purchases
-- =============================================================================
-- Extends the `purchases` and `purchase_items` tables with every field the
-- Purchases UI already renders (PO form, purchase cart, stock receiving card,
-- GRN note and invoice preview) so the module can persist full purchase orders:
--
--   purchases
--     * order_date / expected_delivery_date / actual_delivery_date   (dates)
--     * delivery_status   (new enum mirroring the UI's DeliveryStatus badge)
--     * subtotal / freight_charge / tax_amount                        (finances)
--     * payment_terms / warehouse_location                            (terms)
--     * grn_number / grn_date / received_by_staff_id                  (GRN)
--   purchase_items
--     * quantity_received   (split of the ordered quantity for receiving)
--     * batch_number / expiry_date                                    (receiving)
--
-- The base columns (purchase_number, supplier_id, total_amount, amount_paid,
-- status, received_at, notes, created_by_staff_id) and the line-item core
-- (product_id, unit_name, quantity, unit_cost, subtotal) were created by the
-- initial schema. Supplier name/contact/phone/address and payment terms come
-- from the `suppliers` table through supplier_id.
--
-- The existing `purchase_status` enum (RECEIVED/PENDING/CANCELLED) is kept on
-- `status` as the accounting lifecycle; the richer delivery workflow the UI
-- filters and badges on lives in the new `delivery_status` column.
--
-- This migration is idempotent: columns and indexes use IF NOT EXISTS, and the
-- enum and check constraints use guarded DO blocks because PostgreSQL offers no
-- native IF NOT EXISTS for those DDL statements.
--
-- Apply this file in the Supabase SQL editor (or `supabase db push`) AFTER the
-- initial schema and the suppliers module migrations (the column default below
-- references the supplier_payment_terms enum created by the suppliers module).
-- =============================================================================

begin;

-- Purchase delivery status enum (mirrors the UI's DeliveryStatus values).
do $$
begin
  if not exists (select 1 from pg_type where typname = 'purchase_delivery_status') then
    create type public.purchase_delivery_status as enum (
      'DRAFT',
      'ORDERED',
      'AWAITING_DELIVERY',
      'PARTIALLY_RECEIVED',
      'FULLY_RECEIVED',
      'CANCELLED'
    );
  end if;
end
$$;

-- Purchases: ordering/delivery dates, delivery workflow, finances, terms,
-- warehouse routing and GRN details captured by the UI.
alter table public.purchases
  add column if not exists order_date date not null default current_date,
  add column if not exists expected_delivery_date date,
  add column if not exists actual_delivery_date date,
  add column if not exists delivery_status public.purchase_delivery_status not null default 'ORDERED',
  add column if not exists subtotal numeric(14,2) not null default 0,
  add column if not exists freight_charge numeric(14,2) not null default 0,
  add column if not exists tax_amount numeric(14,2) not null default 0,
  add column if not exists payment_terms public.supplier_payment_terms not null default '30_DAYS_NET',
  add column if not exists warehouse_location text,
  add column if not exists grn_number text,
  add column if not exists grn_date date,
  add column if not exists received_by_staff_id uuid references public.staff (id) on delete set null;

-- Purchase items: received quantity and per-unit receiving details. The
-- existing `quantity` column holds the ordered quantity; `unit_cost` and
-- `subtotal` already map to the UI's cost price and line total.
alter table public.purchase_items
  add column if not exists quantity_received numeric(12,3) not null default 0,
  add column if not exists batch_number text,
  add column if not exists expiry_date date;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'purchases_charges_non_negative'
  ) then
    alter table public.purchases
      add constraint purchases_charges_non_negative check (
        subtotal >= 0 and freight_charge >= 0 and tax_amount >= 0
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'purchases_dates_consistent'
  ) then
    alter table public.purchases
      add constraint purchases_dates_consistent check (
        actual_delivery_date is null
        or expected_delivery_date is null
        or actual_delivery_date >= expected_delivery_date
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'purchases_grn_number_length'
  ) then
    alter table public.purchases
      add constraint purchases_grn_number_length check (
        grn_number is null or char_length(grn_number) between 1 and 40
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'purchases_warehouse_length'
  ) then
    alter table public.purchases
      add constraint purchases_warehouse_length check (
        warehouse_location is null or char_length(warehouse_location) between 1 and 120
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'purchase_items_received_bounds'
  ) then
    alter table public.purchase_items
      add constraint purchase_items_received_bounds check (
        quantity_received >= 0 and quantity_received <= quantity
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'purchase_items_batch_number_length'
  ) then
    alter table public.purchase_items
      add constraint purchase_items_batch_number_length check (
        batch_number is null or char_length(batch_number) between 1 and 80
      );
  end if;
end
$$;

create index if not exists purchases_delivery_status_idx on public.purchases (delivery_status);
create index if not exists purchases_order_date_idx on public.purchases (order_date);
create index if not exists purchases_expected_delivery_date_idx on public.purchases (expected_delivery_date);
create index if not exists purchases_grn_number_idx on public.purchases (grn_number) where grn_number is not null;
create index if not exists purchase_items_quantity_received_idx on public.purchase_items (quantity_received);

commit;
