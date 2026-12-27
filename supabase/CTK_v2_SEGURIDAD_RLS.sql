-- =========================================================================
-- CTK COBROS v10.7.0 — ESQUEMA SEGURO MULTI-NEGOCIO CON RLS (FASE 2)
-- =========================================================================
-- IMPORTANTE:
-- 1. Este script NO borra ni modifica tu tabla actual `public.ctk_sync`.
-- 2. Puedes ejecutarlo en Supabase SQL Editor de forma segura en paralelo
--    para probar usuarios y negocios 100% independientes con auth.uid().
-- 3. Antes de desactivar `public.ctk_sync`, respalda toda tu base de datos
--    y verifica que el conteo de productos, ventas y clientes coincida.
-- =========================================================================

create extension if not exists pgcrypto;

-- 1. Perfiles básicos (vinculados a Supabase Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null default '',
  email text not null default '',
  country_code text not null default 'VE',
  created_at timestamptz not null default now()
);

-- 2. Negocios / Tiendas independientes
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  store_code text unique not null,
  name text not null,
  rif text not null default '',
  country_code text not null default 'VE',
  created_at timestamptz not null default now()
);

-- 3. Miembros por negocio y roles (nunca decididos solo en navegador)
create table if not exists public.store_members (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'supervisor', 'seller')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (store_id, user_id)
);

-- 4. Configuración independiente por negocio
create table if not exists public.store_settings (
  store_id uuid primary key references public.stores(id) on delete cascade,
  rate_bs numeric(14,4) not null default 1,
  iva_pct numeric(5,2) not null default 16,
  igtf_pct numeric(5,2) not null default 3,
  logo_url text not null default '',
  ui_config jsonb not null default '{}'::jsonb,
  cash_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 5. Productos, ventas, clientes, créditos, contabilidad, devoluciones y licencias
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  sku text not null default '',
  name text not null,
  category text not null default 'General',
  cost_usd numeric(14,4) not null default 0,
  price_usd numeric(14,4) not null default 0,
  stock numeric(14,4) not null default 0,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  sale_number text not null,
  seller_user_id uuid references auth.users(id),
  customer_name text not null default 'Consumidor Final',
  total_usd numeric(14,4) not null default 0,
  total_bs numeric(14,4) not null default 0,
  rate_bs numeric(14,4) not null default 1,
  payments jsonb not null default '[]'::jsonb,
  items jsonb not null default '[]'::jsonb,
  status text not null default 'completed' check (status in ('completed', 'voided', 'returned')),
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  doc text not null default '',
  phone text not null default '',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_customers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  doc text not null default '',
  phone text not null default '',
  balance_usd numeric(14,4) not null default 0,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_movements (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  credit_customer_id uuid not null references public.credit_customers(id) on delete cascade,
  kind text not null check (kind in ('charge', 'payment')),
  amount_usd numeric(14,4) not null,
  note text not null default '',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.accounting_entries (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  kind text not null check (kind in ('income', 'expense')),
  concept text not null,
  amount_usd numeric(14,4) not null default 0,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.returns (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  sale_id uuid references public.sales(id) on delete set null,
  sale_number text not null,
  total_usd numeric(14,4) not null default 0,
  processed_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.stores(id) on delete set null,
  license_key text unique not null,
  plan text not null check (plan in ('trial', 'biweekly', 'monthly', 'quarterly', 'annual')),
  active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  actor_user_id uuid references auth.users(id),
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- =========================================================================
-- FUNCIONES AUXILIARES DE SEGURIDAD (RLS POR NEGOCIO Y ROL)
-- =========================================================================
create or replace function public.is_store_member(p_store_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.store_members sm
    where sm.store_id = p_store_id
      and sm.user_id = auth.uid()
      and sm.active = true
  );
$$;

create or replace function public.is_store_manager(p_store_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.store_members sm
    where sm.store_id = p_store_id
      and sm.user_id = auth.uid()
      and sm.active = true
      and sm.role in ('owner', 'admin', 'supervisor')
  );
$$;

-- Habilitar RLS en todas las tablas nuevas
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.store_members enable row level security;
alter table public.store_settings enable row level security;
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.customers enable row level security;
alter table public.credit_customers enable row level security;
alter table public.credit_movements enable row level security;
alter table public.accounting_entries enable row level security;
alter table public.returns enable row level security;
alter table public.licenses enable row level security;
alter table public.audit_logs enable row level security;

-- Políticas básicas seguras (sin USING (true))
create policy "profiles_own" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "stores_member_read" on public.stores
  for select using (public.is_store_member(id) or owner_id = auth.uid());
create policy "stores_owner_write" on public.stores
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "store_members_read" on public.store_members
  for select using (public.is_store_member(store_id));
create policy "store_members_manage" on public.store_members
  for all using (public.is_store_manager(store_id)) with check (public.is_store_manager(store_id));

create policy "store_settings_read" on public.store_settings
  for select using (public.is_store_member(store_id));
create policy "store_settings_manage" on public.store_settings
  for all using (public.is_store_manager(store_id)) with check (public.is_store_manager(store_id));

create policy "products_read" on public.products
  for select using (public.is_store_member(store_id));
create policy "products_manage" on public.products
  for all using (public.is_store_manager(store_id)) with check (public.is_store_manager(store_id));

-- Ventas: vendedor puede leer e insertar, SOLO supervisor/admin puede editar o anular
create policy "sales_read" on public.sales
  for select using (public.is_store_member(store_id));
create policy "sales_insert" on public.sales
  for insert with check (public.is_store_member(store_id));
create policy "sales_update_manager_only" on public.sales
  for update using (public.is_store_manager(store_id)) with check (public.is_store_manager(store_id));
create policy "sales_delete_manager_only" on public.sales
  for delete using (public.is_store_manager(store_id));

create policy "customers_rw" on public.customers
  for all using (public.is_store_member(store_id)) with check (public.is_store_member(store_id));

create policy "credit_customers_read" on public.credit_customers
  for select using (public.is_store_member(store_id));
create policy "credit_customers_manage" on public.credit_customers
  for all using (public.is_store_manager(store_id)) with check (public.is_store_manager(store_id));

-- Créditos: vendedor puede registrar abonos (payment) pero no borrar movimientos
create policy "credit_movements_read" on public.credit_movements
  for select using (public.is_store_member(store_id));
create policy "credit_movements_insert" on public.credit_movements
  for insert with check (public.is_store_member(store_id));

create policy "accounting_manage" on public.accounting_entries
  for all using (public.is_store_manager(store_id)) with check (public.is_store_manager(store_id));

create policy "returns_read" on public.returns
  for select using (public.is_store_member(store_id));
create policy "returns_manage" on public.returns
  for all using (public.is_store_manager(store_id)) with check (public.is_store_manager(store_id));

create policy "licenses_read" on public.licenses
  for select using (public.is_store_member(store_id));

create policy "audit_logs_read" on public.audit_logs
  for select using (public.is_store_manager(store_id));
create policy "audit_logs_insert" on public.audit_logs
  for insert with check (public.is_store_member(store_id));
