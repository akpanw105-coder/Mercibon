-- =============================================================================
-- Mercibon Ventures RBMS — Phase 17 Module 3: Suppliers
-- =============================================================================
-- Extends the `suppliers` table with the fields the Suppliers UI already
-- renders (payment terms, supplied categories, settlement bank details and
-- operations notes) so the module's create/edit forms persist every captured
-- field. The base columns (company_name, contact_person, phone, email,
-- address, outstanding_balance, is_active) were created by the initial schema.
--
-- Payment terms is stored as an enum (matching the schema conventions);
-- categories are stored as a text[] so the UI's comma-separated list maps to a
-- structured, searchable value. Bank settlement details are plain text columns
-- because the UI captures them as free-form strings.
--
-- This migration is idempotent: it can be re-applied safely. Columns and
-- indexes use IF NOT EXISTS; the enum and check constraints use guarded DO
-- blocks because PostgreSQL offers no native IF NOT EXISTS for those DDL
-- statements.
--
-- Apply this file in the Supabase SQL editor (or `supabase db push`) AFTER the
-- initial schema migration.Suppliers Module Migration
-- =============================================================================

begin;

-- Supplier payment terms enum (mirrors the UI's four dropdown options).
do $$
begin
  if not exists (select 1 from pg_type where typname = 'supplier_payment_terms') then
    create type public.supplier_payment_terms as enum (
      '14_DAYS_NET',
      '30_DAYS_NET',
      'CASH_ON_DELIVERY',
      'ADVANCE_DEPOSIT'
    );
  end if;
end
$$;

alter table public.suppliers
  add column if not exists categories_supplied text[] not null default '{}',
  add column if not exists payment_terms public.supplier_payment_terms not null default '30_DAYS_NET',
  add column if not exists bank_name text,
  add column if not exists account_name text,
  add column if not exists account_number text,
  add column if not exists notes text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'suppliers_categories_count'
  ) then
    alter table public.suppliers
      add constraint suppliers_categories_count check (
        cardinality(categories_supplied) <= 20
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'suppliers_bank_name_length'
  ) then
    alter table public.suppliers
      add constraint suppliers_bank_name_length check (
        bank_name is null or char_length(bank_name) between 1 and 120
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'suppliers_account_name_length'
  ) then
    alter table public.suppliers
      add constraint suppliers_account_name_length check (
        account_name is null or char_length(account_name) between 1 and 160
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'suppliers_account_number_length'
  ) then
    alter table public.suppliers
      add constraint suppliers_account_number_length check (
        account_number is null or char_length(account_number) between 6 and 20
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'suppliers_notes_length'
  ) then
    alter table public.suppliers
      add constraint suppliers_notes_length check (
        notes is null or char_length(notes) between 1 and 2000
      );
  end if;
end
$$;

create index if not exists suppliers_email_idx on public.suppliers (email);
create index if not exists suppliers_payment_terms_idx on public.suppliers (payment_terms);
create index if not exists suppliers_categories_gin_idx
  on public.suppliers using gin (categories_supplied);

commit;
