-- =============================================================================
-- Mercibon Ventures RBMS — Phase 16 Module 2: Customers & Debtors
-- =============================================================================
-- Extends the `customers` table with the fields the Customers UI already
-- renders (business name, email, customer type, preferred payment method and
-- account notes) so the module's create/edit forms persist every captured
-- field. The base columns (name, phone, address, credit_limit,
-- current_credit_balance, is_active) were created by the initial schema.
--
-- Customer type is stored as an enum (matching the schema conventions);
-- preferred payment method is a checked text column because the UI's values
-- (POS Card, Store Credit) are not covered by the existing `payment_method`
-- enum used by sales.
--
-- Apply this file in the Supabase SQL editor (or `supabase db push`) AFTER the
-- initial schema migration.
-- =============================================================================

begin;

-- Customer classification enum (mirrors the UI's four account types).
create type public.customer_type as enum (
  'WALK_IN',
  'RETAIL',
  'WHOLESALE',
  'CREDIT'
);

alter table public.customers
  add column business_name text,
  add column email text,
  add column customer_type public.customer_type not null default 'WALK_IN',
  add column preferred_payment_method text,
  add column notes text;

alter table public.customers
  add constraint customers_business_name_length check (
    business_name is null or char_length(business_name) between 2 and 200
  ),
  add constraint customers_email_length check (
    email is null or char_length(email) between 3 and 254
  ),
  add constraint customers_email_format check (
    email is null or email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  ),
  add constraint customers_preferred_payment_method_check check (
    preferred_payment_method is null or preferred_payment_method in (
      'CASH', 'BANK_TRANSFER', 'POS_CARD', 'STORE_CREDIT'
    )
  ),
  add constraint customers_notes_length check (
    notes is null or char_length(notes) between 1 and 2000
  );

create index customers_email_idx on public.customers (email);

commit;
