-- ============================================================
-- Mercibon Ventures — Supabase schema snapshot
-- Checkpoint: v0.9.0-core-complete (before Reports module)
-- Generated : 2026-08-05
-- Source    : supabase/migrations/*.sql (applied in filename order)
-- Restore   : psql -f this file, or supabase db pull / db reset
-- ============================================================

-- ------------------------------------------------------------
-- FILE: supabase/migrations/20260804000000_initial_schema.sql
-- ------------------------------------------------------------
-- =============================================================================
-- Mercibon Ventures RBMS — Initial Database Schema
-- =============================================================================
-- A complete Supabase/PostgreSQL schema for the Retail Business Management
-- System: products, inventory (multi-unit), sales, purchases, customers,
-- suppliers, expenses, finance ledger, staff, attendance, reports & settings.
--
-- Conventions
--   * UUID primary keys generated client-side or by gen_random_uuid().
--   * Money stored as NUMERIC(14,2) (NGN); quantities as NUMERIC to avoid
--     floating-point drift; unit-conversion factors as NUMERIC(10,4).
--   * All tables carry created_at / updated_at (except pure audit logs which
--     still keep both for consistency with the repository contracts).
--   * Row Level Security is enabled on every table; policies are driven by the
--     role stored in the Supabase JWT (app_metadata.role, falling back to
--     user_metadata.role), mirroring lib/constants/permissions.ts.
--
-- This migration is a DDL-only artifact: it is NOT executed here.
-- =============================================================================

begin;

-- -----------------------------------------------------------------------------
-- 0. Extensions
-- -----------------------------------------------------------------------------
create extension if not exists "pgcrypto"; -- gen_random_uuid()
create extension if not exists "pg_trgm";  -- fuzzy name search

-- =============================================================================
-- 1. Enumerated types
-- =============================================================================

-- Staff roles (mirrors lib/constants/roles.ts — 9 roles).
create type public.user_role as enum (
  'OWNER',
  'ADMIN',
  'STORE_MANAGER',
  'CASHIER',
  'INVENTORY_OFFICER',
  'PROCUREMENT_OFFICER',
  'FINANCE_OFFICER',
  'SALES_REPRESENTATIVE',
  'VIEWER'
);

create type public.sale_status as enum (
  'COMPLETED',
  'PARTIAL_CREDIT',
  'FULL_CREDIT',
  'CANCELLED'
);

create type public.payment_method as enum (
  'CASH',
  'BANK_TRANSFER',
  'CREDIT',
  'SPLIT'
);

create type public.purchase_status as enum (
  'RECEIVED',
  'PENDING',
  'CANCELLED'
);

create type public.stock_movement_type as enum (
  'PURCHASE_INTAKE',
  'SALE',
  'ADJUSTMENT',
  'DAMAGE_WRITEOFF',
  'RETURN'
);

create type public.adjustment_reason as enum (
  'DAMAGED',
  'EXPIRED',
  'LEAKED',
  'THEFT',
  'PERSONAL_USE',
  'COUNT_RECONCILIATION'
);

create type public.expense_category as enum (
  'TRANSPORT',
  'POWER_FUEL',
  'SHOP_RENT',
  'LOGISTICS',
  'SALARIES',
  'UTILITIES',
  'MAINTENANCE',
  'OTHER'
);

create type public.attendance_status as enum (
  'PRESENT',
  'ABSENT',
  'LATE',
  'HALF_DAY',
  'LEAVE'
);

create type public.finance_entry_type as enum (
  'INCOME',
  'EXPENSE',
  'TRANSFER',
  'DEBT_PAYMENT'
);

-- =============================================================================
-- 2. Helper functions (auth / RLS / timestamps)
-- =============================================================================

-- Returns the role of the calling user from the JWT. The app stores the role
-- in user metadata at registration (lib/auth/auth.ts) and administrators may
-- promote it into app_metadata; app_metadata wins.
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role')::public.user_role,
    (auth.jwt() -> 'user_metadata' ->> 'role')::public.user_role,
    'VIEWER'::public.user_role
  );
$$;

-- True when the caller holds one of the given roles.
-- Parameters are text[] (not user_role[]) because policies pass untyped
-- string arrays (array['OWNER', 'ADMIN', ...]) which PostgreSQL infers as
-- text[]; passing user_role[] would make the policy calls unresolvable.
create or replace function public.has_any_role(p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role()::text = any(p_roles);
$$;

-- Owners and Administrators have unrestricted write access.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() in ('OWNER', 'ADMIN');
$$;

-- Keeps updated_at in sync on every row change.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Creates a profile row whenever a Supabase auth user signs up. The role
-- defaults to VIEWER until an administrator assigns one.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(
      (new.raw_user_meta_data ->> 'role')::public.user_role,
      'VIEWER'::public.user_role
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- =============================================================================
-- 3. Tables (dependency order)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 3.1 profiles — mirror of auth.users (1:1)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  full_name  text not null default '',
  phone      text,
  role       public.user_role not null default 'VIEWER',
  is_active  boolean not null default true,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_email_length check (char_length(email) between 3 and 255)
);

create index profiles_role_idx on public.profiles (role);

-- -----------------------------------------------------------------------------
-- 3.2 categories — product groupings
-- -----------------------------------------------------------------------------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint categories_name_length check (char_length(name) between 2 and 120),
  constraint categories_name_unique unique (name)
);

-- -----------------------------------------------------------------------------
-- 3.3 products — the base catalogue (stock tracked in base unit)
-- -----------------------------------------------------------------------------
create table public.products (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  code               text not null,
  category_id        uuid not null references public.categories (id) on delete restrict,
  base_unit          text not null default 'Piece',
  cost_price_base    numeric(14,2) not null default 0,
  selling_price_base numeric(14,2) not null default 0,
  current_stock_base numeric(12,3) not null default 0,
  reorder_level_base numeric(12,3) not null default 0,
  image_url          text,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint products_name_length check (char_length(name) between 2 and 160),
  constraint products_code_length check (char_length(code) between 1 and 64),
  constraint products_code_unique unique (code),
  constraint products_prices_non_negative check (
    cost_price_base >= 0 and selling_price_base >= 0
  ),
  constraint products_stock_non_negative check (
    current_stock_base >= 0 and reorder_level_base >= 0
  )
);

create index products_category_id_idx on public.products (category_id);
create index products_name_trgm_idx on public.products using gin (name gin_trgm_ops);
create index products_is_active_idx on public.products (is_active);

-- -----------------------------------------------------------------------------
-- 3.4 unit_conversions — Nigerian trade multi-unit packaging (crate, mudu, bag,
--     jerrican…) expressed as a multiplier of the product's base unit.
-- -----------------------------------------------------------------------------
create table public.unit_conversions (
  id                       uuid primary key default gen_random_uuid(),
  product_id               uuid not null references public.products (id) on delete cascade,
  unit_name                text not null,
  conversion_factor        numeric(10,4) not null,
  selling_price            numeric(14,2) not null default 0,
  is_default_selling_unit  boolean not null default false,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),

  constraint unit_conversions_unit_name_length check (
    char_length(unit_name) between 1 and 60
  ),
  constraint unit_conversions_factor_positive check (conversion_factor > 0),
  constraint unit_conversions_price_non_negative check (selling_price >= 0),
  constraint unit_conversions_product_unit_unique unique (product_id, unit_name)
);

create index unit_conversions_product_id_idx on public.unit_conversions (product_id);
create index unit_conversions_default_unit_idx
  on public.unit_conversions (product_id) where is_default_selling_unit;

-- -----------------------------------------------------------------------------
-- 3.5 customers — buyers with optional credit accounts
-- -----------------------------------------------------------------------------
create table public.customers (
  id                     uuid primary key default gen_random_uuid(),
  name                   text not null,
  phone                  text,
  address                text,
  credit_limit           numeric(14,2) not null default 0,
  current_credit_balance numeric(14,2) not null default 0,
  is_active              boolean not null default true,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),

  constraint customers_name_length check (char_length(name) between 2 and 160),
  constraint customers_phone_length check (phone is null or char_length(phone) between 7 and 20),
  constraint customers_credit_limit_non_negative check (credit_limit >= 0),
  constraint customers_balance_non_negative check (current_credit_balance >= 0)
);

create index customers_name_trgm_idx on public.customers using gin (name gin_trgm_ops);
create index customers_phone_idx on public.customers (phone);
create index customers_active_idx on public.customers (is_active);

-- -----------------------------------------------------------------------------
-- 3.6 suppliers — vendors products are purchased from
-- -----------------------------------------------------------------------------
create table public.suppliers (
  id                  uuid primary key default gen_random_uuid(),
  company_name        text not null,
  contact_person      text,
  phone               text,
  email               text,
  address             text,
  outstanding_balance numeric(14,2) not null default 0,
  is_active           boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint suppliers_company_name_length check (
    char_length(company_name) between 2 and 160
  ),
  constraint suppliers_company_name_unique unique (company_name),
  constraint suppliers_phone_length check (phone is null or char_length(phone) between 7 and 20),
  constraint suppliers_email_format check (
    email is null or email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  ),
  constraint suppliers_balance_non_negative check (outstanding_balance >= 0)
);

create index suppliers_company_name_trgm_idx
  on public.suppliers using gin (company_name gin_trgm_ops);
create index suppliers_phone_idx on public.suppliers (phone);

-- -----------------------------------------------------------------------------
-- 3.7 staff — employees, optionally linked to an auth user
-- -----------------------------------------------------------------------------
create table public.staff (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid unique references auth.users (id) on delete set null,
  name       text not null,
  email      text unique,
  phone      text,
  role       public.user_role not null default 'VIEWER',
  active     boolean not null default true,
  hire_date  date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint staff_name_length check (char_length(name) between 2 and 160),
  constraint staff_email_format check (
    email is null or email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  )
);

create index staff_role_idx on public.staff (role);
create index staff_active_idx on public.staff (active);

-- -----------------------------------------------------------------------------
-- 3.8 purchases — supplier purchase orders / stock receipts
-- -----------------------------------------------------------------------------
create table public.purchases (
  id                 uuid primary key default gen_random_uuid(),
  purchase_number    text not null,
  supplier_id        uuid not null references public.suppliers (id) on delete restrict,
  total_amount       numeric(14,2) not null default 0,
  amount_paid        numeric(14,2) not null default 0,
  status             public.purchase_status not null default 'PENDING',
  received_at        timestamptz,
  notes              text,
  created_by_staff_id uuid references public.staff (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint purchases_number_length check (
    char_length(purchase_number) between 1 and 40
  ),
  constraint purchases_number_unique unique (purchase_number),
  constraint purchases_amounts_non_negative check (
    total_amount >= 0 and amount_paid >= 0 and amount_paid <= total_amount
  )
);

create index purchases_supplier_id_idx on public.purchases (supplier_id);
create index purchases_status_idx on public.purchases (status);
create index purchases_created_by_staff_id_idx on public.purchases (created_by_staff_id);
create index purchases_created_at_idx on public.purchases (created_at desc);

-- -----------------------------------------------------------------------------
-- 3.9 purchase_items — line items of a purchase
-- -----------------------------------------------------------------------------
create table public.purchase_items (
  id          uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete restrict,
  unit_name   text not null default 'Base',
  quantity    numeric(12,3) not null,
  unit_cost   numeric(14,2) not null default 0,
  subtotal    numeric(14,2) not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint purchase_items_quantity_positive check (quantity > 0),
  constraint purchase_items_cost_non_negative check (unit_cost >= 0),
  constraint purchase_items_subtotal_non_negative check (subtotal >= 0)
);

create index purchase_items_purchase_id_idx on public.purchase_items (purchase_id);
create index purchase_items_product_id_idx on public.purchase_items (product_id);

-- -----------------------------------------------------------------------------
-- 3.10 sales — POS / walk-in / credit sales
-- -----------------------------------------------------------------------------
create table public.sales (
  id              uuid primary key default gen_random_uuid(),
  invoice_number  text not null,
  customer_id     uuid references public.customers (id) on delete set null,
  total_amount    numeric(14,2) not null default 0,
  discount_amount numeric(14,2) not null default 0,
  net_amount      numeric(14,2) not null default 0,
  amount_paid     numeric(14,2) not null default 0,
  balance_due     numeric(14,2) not null default 0,
  payment_method  public.payment_method not null default 'CASH',
  status          public.sale_status not null default 'COMPLETED',
  due_date        date,
  sold_by_staff_id uuid references public.staff (id) on delete set null,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint sales_invoice_length check (char_length(invoice_number) between 1 and 40),
  constraint sales_invoice_unique unique (invoice_number),
  constraint sales_amounts_non_negative check (
    total_amount >= 0 and discount_amount >= 0 and net_amount >= 0
    and amount_paid >= 0 and balance_due >= 0
  ),
  constraint sales_discount_not_exceeding_total check (discount_amount <= total_amount),
  constraint sales_balance_consistent check (
    balance_due = net_amount - amount_paid
  ),
  constraint sales_paid_not_exceeding_net check (amount_paid <= net_amount)
);

create index sales_customer_id_idx on public.sales (customer_id);
create index sales_sold_by_staff_id_idx on public.sales (sold_by_staff_id);
create index sales_status_idx on public.sales (status);
create index sales_created_at_idx on public.sales (created_at desc);
create index sales_due_date_idx on public.sales (due_date) where status in ('PARTIAL_CREDIT', 'FULL_CREDIT');

-- -----------------------------------------------------------------------------
-- 3.11 sale_items — line items of a sale (unit-aware pricing)
-- -----------------------------------------------------------------------------
create table public.sale_items (
  id         uuid primary key default gen_random_uuid(),
  sale_id    uuid not null references public.sales (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  unit_name  text not null default 'Base',
  quantity   numeric(12,3) not null,
  unit_price numeric(14,2) not null default 0,
  subtotal   numeric(14,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint sale_items_quantity_positive check (quantity > 0),
  constraint sale_items_price_non_negative check (unit_price >= 0),
  constraint sale_items_subtotal_non_negative check (subtotal >= 0)
);

create index sale_items_sale_id_idx on public.sale_items (sale_id);
create index sale_items_product_id_idx on public.sale_items (product_id);

-- -----------------------------------------------------------------------------
-- 3.12 inventory_movements — immutable stock audit ledger
-- -----------------------------------------------------------------------------
create table public.inventory_movements (
  id                  uuid primary key default gen_random_uuid(),
  product_id          uuid not null references public.products (id) on delete restrict,
  type                public.stock_movement_type not null,
  quantity_delta_base numeric(12,3) not null,
  unit_cost_base      numeric(14,2),  -- unit cost at movement time (for WAC)
  reference_type      text,           -- e.g. 'sale', 'purchase', 'adjustment'
  reference_id        uuid,
  reason_code         public.adjustment_reason,
  reason              text,
  created_by_staff_id uuid references public.staff (id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint inventory_movements_delta_non_zero check (quantity_delta_base <> 0),
  constraint inventory_movements_reference_type_length check (
    reference_type is null or char_length(reference_type) between 1 and 40
  )
);

create index inventory_movements_product_id_idx on public.inventory_movements (product_id);
create index inventory_movements_type_idx on public.inventory_movements (type);
create index inventory_movements_reference_idx
  on public.inventory_movements (reference_type, reference_id);
create index inventory_movements_created_at_idx
  on public.inventory_movements (product_id, created_at desc);
create index inventory_movements_created_by_staff_id_idx
  on public.inventory_movements (created_by_staff_id);

-- -----------------------------------------------------------------------------
-- 3.13 expenses — operational expense records
-- -----------------------------------------------------------------------------
create table public.expenses (
  id                 uuid primary key default gen_random_uuid(),
  category           public.expense_category not null default 'OTHER',
  amount             numeric(14,2) not null,
  description        text,
  expense_date       date not null default current_date,
  payment_method     public.payment_method not null default 'CASH',
  logged_by_staff_id uuid references public.staff (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint expenses_amount_positive check (amount > 0),
  constraint expenses_description_length check (
    description is null or char_length(description) between 1 and 500
  )
);

create index expenses_category_idx on public.expenses (category);
create index expenses_logged_by_staff_id_idx on public.expenses (logged_by_staff_id);
create index expenses_date_idx on public.expenses (expense_date desc);

-- -----------------------------------------------------------------------------
-- 3.14 finance — cashbook / bank-account ledger (FinanceRepository)
-- -----------------------------------------------------------------------------
create table public.finance (
  id                 uuid primary key default gen_random_uuid(),
  entry_type         public.finance_entry_type not null default 'INCOME',
  amount             numeric(14,2) not null,
  account_name       text not null default 'Cash',
  description        text,
  transaction_date   date not null default current_date,
  reference_type     text,
  reference_id       uuid,
  logged_by_staff_id uuid references public.staff (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint finance_amount_non_zero check (amount <> 0),
  constraint finance_account_length check (char_length(account_name) between 1 and 80),
  constraint finance_description_length check (
    description is null or char_length(description) between 1 and 500
  )
);

create index finance_entry_type_idx on public.finance (entry_type);
create index finance_transaction_date_idx on public.finance (transaction_date desc);
create index finance_logged_by_staff_id_idx on public.finance (logged_by_staff_id);
create index finance_reference_idx on public.finance (reference_type, reference_id);

-- -----------------------------------------------------------------------------
-- 3.15 attendance — staff attendance records
-- -----------------------------------------------------------------------------
create table public.attendance (
  id         uuid primary key default gen_random_uuid(),
  staff_id   uuid not null references public.staff (id) on delete cascade,
  date       date not null default current_date,
  check_in   timestamptz,
  check_out  timestamptz,
  status     public.attendance_status not null default 'PRESENT',
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint attendance_staff_date_unique unique (staff_id, date),
  constraint attendance_check_out_after_check_in check (
    check_in is null or check_out is null or check_out >= check_in
  )
);

create index attendance_date_idx on public.attendance (date);
create index attendance_status_idx on public.attendance (status);

-- -----------------------------------------------------------------------------
-- 3.16 reports — stored generated reports & analytics snapshots
-- -----------------------------------------------------------------------------
create table public.reports (
  id                  uuid primary key default gen_random_uuid(),
  report_type         text not null,
  title               text not null,
  parameters          jsonb not null default '{}'::jsonb,
  data                jsonb,
  generated_by_staff_id uuid references public.staff (id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint reports_report_type_length check (
    char_length(report_type) between 1 and 80
  ),
  constraint reports_title_length check (char_length(title) between 1 and 200)
);

create index reports_report_type_idx on public.reports (report_type);
create index reports_generated_by_staff_id_idx on public.reports (generated_by_staff_id);
create index reports_created_at_idx on public.reports (created_at desc);

-- -----------------------------------------------------------------------------
-- 3.17 settings — key/value business configuration (jsonb values)
-- -----------------------------------------------------------------------------
create table public.settings (
  id                 uuid primary key default gen_random_uuid(),
  key                text not null,
  value              jsonb not null default '{}'::jsonb,
  description        text,
  updated_by_staff_id uuid references public.staff (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint settings_key_length check (char_length(key) between 1 and 100),
  constraint settings_key_unique unique (key)
);

-- =============================================================================
-- 4. updated_at triggers
-- =============================================================================
create trigger trg_profiles_updated_at
  before update on public.profiles for each row execute function public.set_updated_at();
create trigger trg_categories_updated_at
  before update on public.categories for each row execute function public.set_updated_at();
create trigger trg_products_updated_at
  before update on public.products for each row execute function public.set_updated_at();
create trigger trg_unit_conversions_updated_at
  before update on public.unit_conversions for each row execute function public.set_updated_at();
create trigger trg_customers_updated_at
  before update on public.customers for each row execute function public.set_updated_at();
create trigger trg_suppliers_updated_at
  before update on public.suppliers for each row execute function public.set_updated_at();
create trigger trg_staff_updated_at
  before update on public.staff for each row execute function public.set_updated_at();
create trigger trg_purchases_updated_at
  before update on public.purchases for each row execute function public.set_updated_at();
create trigger trg_purchase_items_updated_at
  before update on public.purchase_items for each row execute function public.set_updated_at();
create trigger trg_sales_updated_at
  before update on public.sales for each row execute function public.set_updated_at();
create trigger trg_sale_items_updated_at
  before update on public.sale_items for each row execute function public.set_updated_at();
create trigger trg_inventory_movements_updated_at
  before update on public.inventory_movements for each row execute function public.set_updated_at();
create trigger trg_expenses_updated_at
  before update on public.expenses for each row execute function public.set_updated_at();
create trigger trg_finance_updated_at
  before update on public.finance for each row execute function public.set_updated_at();
create trigger trg_attendance_updated_at
  before update on public.attendance for each row execute function public.set_updated_at();
create trigger trg_reports_updated_at
  before update on public.reports for each row execute function public.set_updated_at();
create trigger trg_settings_updated_at
  before update on public.settings for each row execute function public.set_updated_at();

-- =============================================================================
-- 5. Row Level Security
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 5.1 profiles
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy profiles_select_own on public.profiles
  for select using (id = auth.uid());
create policy profiles_select_admin on public.profiles
  for select using (public.is_admin());
create policy profiles_insert_own on public.profiles
  for insert with check (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid());
create policy profiles_update_admin on public.profiles
  for update using (public.is_admin())
  with check (public.is_admin());
create policy profiles_delete_admin on public.profiles
  for delete using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.2 categories
-- -----------------------------------------------------------------------------
alter table public.categories enable row level security;

create policy categories_select on public.categories
  for select to authenticated using (true);
create policy categories_insert on public.categories
  for insert to authenticated
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER']));
create policy categories_update on public.categories
  for update to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER']))
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER']));
create policy categories_delete on public.categories
  for delete to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN']));

-- -----------------------------------------------------------------------------
-- 5.3 products
-- -----------------------------------------------------------------------------
alter table public.products enable row level security;

create policy products_select on public.products
  for select to authenticated using (true);
create policy products_insert on public.products
  for insert to authenticated
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER']));
create policy products_update on public.products
  for update to authenticated
  using (
    public.is_admin()
    or public.has_any_role(array['STORE_MANAGER', 'PROCUREMENT_OFFICER'])
  )
  with check (
    public.is_admin()
    or public.has_any_role(array['STORE_MANAGER', 'PROCUREMENT_OFFICER'])
  );
create policy products_delete on public.products
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.4 unit_conversions
-- -----------------------------------------------------------------------------
alter table public.unit_conversions enable row level security;

create policy unit_conversions_select on public.unit_conversions
  for select to authenticated using (true);
create policy unit_conversions_insert on public.unit_conversions
  for insert to authenticated
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER']));
create policy unit_conversions_update on public.unit_conversions
  for update to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER', 'STORE_MANAGER']))
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER', 'STORE_MANAGER']));
create policy unit_conversions_delete on public.unit_conversions
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.5 customers
-- -----------------------------------------------------------------------------
alter table public.customers enable row level security;

create policy customers_select on public.customers
  for select to authenticated using (true);
create policy customers_insert on public.customers
  for insert to authenticated
  with check (
    public.is_admin()
    or public.has_any_role(array['CASHIER', 'SALES_REPRESENTATIVE'])
  );
create policy customers_update on public.customers
  for update to authenticated
  using (
    public.is_admin()
    or public.has_any_role(array['SALES_REPRESENTATIVE', 'FINANCE_OFFICER'])
  )
  with check (
    public.is_admin()
    or public.has_any_role(array['SALES_REPRESENTATIVE', 'FINANCE_OFFICER'])
  );
create policy customers_delete on public.customers
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.6 suppliers
-- -----------------------------------------------------------------------------
alter table public.suppliers enable row level security;

create policy suppliers_select on public.suppliers
  for select to authenticated using (true);
create policy suppliers_insert on public.suppliers
  for insert to authenticated
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER']));
create policy suppliers_update on public.suppliers
  for update to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER']))
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'PROCUREMENT_OFFICER']));
create policy suppliers_delete on public.suppliers
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.7 staff
-- -----------------------------------------------------------------------------
alter table public.staff enable row level security;

create policy staff_select on public.staff
  for select to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'VIEWER']));
create policy staff_insert on public.staff
  for insert to authenticated
  with check (public.is_admin());
create policy staff_update on public.staff
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
create policy staff_delete on public.staff
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.8 purchases
-- -----------------------------------------------------------------------------
alter table public.purchases enable row level security;

create policy purchases_select on public.purchases
  for select to authenticated using (true);
create policy purchases_insert on public.purchases
  for insert to authenticated
  with check (
    public.is_admin()
    or public.has_any_role(array['PROCUREMENT_OFFICER', 'STORE_MANAGER'])
  );
create policy purchases_update on public.purchases
  for update to authenticated
  using (
    public.is_admin()
    or public.has_any_role(array['PROCUREMENT_OFFICER', 'STORE_MANAGER'])
  )
  with check (
    public.is_admin()
    or public.has_any_role(array['PROCUREMENT_OFFICER', 'STORE_MANAGER'])
  );
create policy purchases_delete on public.purchases
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.9 purchase_items
-- -----------------------------------------------------------------------------
alter table public.purchase_items enable row level security;

create policy purchase_items_select on public.purchase_items
  for select to authenticated using (true);
create policy purchase_items_insert on public.purchase_items
  for insert to authenticated
  with check (
    public.is_admin()
    or public.has_any_role(array['PROCUREMENT_OFFICER', 'STORE_MANAGER'])
  );
create policy purchase_items_update on public.purchase_items
  for update to authenticated
  using (
    public.is_admin()
    or public.has_any_role(array['PROCUREMENT_OFFICER', 'STORE_MANAGER'])
  )
  with check (
    public.is_admin()
    or public.has_any_role(array['PROCUREMENT_OFFICER', 'STORE_MANAGER'])
  );
create policy purchase_items_delete on public.purchase_items
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.10 sales
-- -----------------------------------------------------------------------------
alter table public.sales enable row level security;

create policy sales_select on public.sales
  for select to authenticated using (true);
create policy sales_insert on public.sales
  for insert to authenticated
  with check (
    public.is_admin()
    or public.has_any_role(array['CASHIER', 'SALES_REPRESENTATIVE'])
  );
create policy sales_update on public.sales
  for update to authenticated
  using (
    public.is_admin()
    or public.has_any_role(array['CASHIER', 'SALES_REPRESENTATIVE'])
  )
  with check (
    public.is_admin()
    or public.has_any_role(array['CASHIER', 'SALES_REPRESENTATIVE'])
  );
create policy sales_delete on public.sales
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.11 sale_items
-- -----------------------------------------------------------------------------
alter table public.sale_items enable row level security;

create policy sale_items_select on public.sale_items
  for select to authenticated using (true);
create policy sale_items_insert on public.sale_items
  for insert to authenticated
  with check (
    public.is_admin()
    or public.has_any_role(array['CASHIER', 'SALES_REPRESENTATIVE'])
  );
create policy sale_items_update on public.sale_items
  for update to authenticated
  using (
    public.is_admin()
    or public.has_any_role(array['CASHIER', 'SALES_REPRESENTATIVE'])
  )
  with check (
    public.is_admin()
    or public.has_any_role(array['CASHIER', 'SALES_REPRESENTATIVE'])
  );
create policy sale_items_delete on public.sale_items
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.12 inventory_movements
-- -----------------------------------------------------------------------------
alter table public.inventory_movements enable row level security;

create policy inventory_movements_select on public.inventory_movements
  for select to authenticated using (true);
create policy inventory_movements_insert on public.inventory_movements
  for insert to authenticated
  with check (
    public.is_admin()
    or public.has_any_role(array['STORE_MANAGER', 'INVENTORY_OFFICER', 'PROCUREMENT_OFFICER', 'CASHIER', 'SALES_REPRESENTATIVE'])
  );
create policy inventory_movements_update on public.inventory_movements
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
create policy inventory_movements_delete on public.inventory_movements
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.13 expenses
-- -----------------------------------------------------------------------------
alter table public.expenses enable row level security;

create policy expenses_select on public.expenses
  for select to authenticated using (true);
create policy expenses_insert on public.expenses
  for insert to authenticated
  with check (
    public.is_admin()
    or public.has_any_role(array['FINANCE_OFFICER', 'STORE_MANAGER'])
  );
create policy expenses_update on public.expenses
  for update to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER']))
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER']));
create policy expenses_delete on public.expenses
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.14 finance
-- -----------------------------------------------------------------------------
alter table public.finance enable row level security;

create policy finance_select on public.finance
  for select to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER', 'VIEWER']));
create policy finance_insert on public.finance
  for insert to authenticated
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER']));
create policy finance_update on public.finance
  for update to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER']))
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER']));
create policy finance_delete on public.finance
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.15 attendance
-- -----------------------------------------------------------------------------
alter table public.attendance enable row level security;

create policy attendance_select on public.attendance
  for select to authenticated using (true);
create policy attendance_insert on public.attendance
  for insert to authenticated
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'STORE_MANAGER']));
create policy attendance_update on public.attendance
  for update to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'STORE_MANAGER']))
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'STORE_MANAGER']));
create policy attendance_delete on public.attendance
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.16 reports
-- -----------------------------------------------------------------------------
alter table public.reports enable row level security;

create policy reports_select on public.reports
  for select to authenticated using (true);
create policy reports_insert on public.reports
  for insert to authenticated
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER']));
create policy reports_update on public.reports
  for update to authenticated
  using (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER']))
  with check (public.has_any_role(array['OWNER', 'ADMIN', 'FINANCE_OFFICER']));
create policy reports_delete on public.reports
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5.17 settings
-- -----------------------------------------------------------------------------
alter table public.settings enable row level security;

create policy settings_select on public.settings
  for select to authenticated using (true);
create policy settings_insert on public.settings
  for insert to authenticated
  with check (public.is_admin());
create policy settings_update on public.settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
create policy settings_delete on public.settings
  for delete to authenticated
  using (public.is_admin());

-- =============================================================================
-- 6. Auth integration — auto-create a profile on signup
-- =============================================================================
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

commit;


-- ------------------------------------------------------------
-- FILE: supabase/migrations/20260804010000_customers_module.sql
-- ------------------------------------------------------------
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


-- ------------------------------------------------------------
-- FILE: supabase/migrations/20260805000000_suppliers_module.sql
-- ------------------------------------------------------------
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


-- ------------------------------------------------------------
-- FILE: supabase/migrations/20260805000001_purchases_module.sql
-- ------------------------------------------------------------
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

