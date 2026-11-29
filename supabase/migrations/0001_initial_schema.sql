-- Jerseyon Initial Database Schema & Row Level Security
-- Phase 2: Postgres tables, constraints, triggers, and strict RLS policies

create extension if not exists "pgcrypto";

-- 1. Profiles (Admin role is strictly managed by trusted server/SQL operations)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  display_name text,
  created_at timestamptz not null default now()
);

-- Auto-create profile row on signup with forced 'customer' role
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, display_name)
  values (
    new.id,
    'customer',
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Prevent non-admin users from escalating their own role
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if not exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    ) and auth.role() <> 'service_role' then
      raise exception 'Only trusted administrators can change profile roles';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_role_update on public.profiles;
create trigger guard_profile_role_update
  before update on public.profiles
  for each row execute procedure public.prevent_role_self_escalation();

-- Trusted admin check helper
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  category text not null default 'Football / Futsal',
  fabric_weight text not null default '',
  base_price numeric(10, 2) not null default 0 check (base_price >= 0),
  active boolean not null default true,
  model_glb_url text,
  model_version text not null default 'v1',
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Patterns
create table if not exists public.patterns (
  id uuid primary key default gen_random_uuid(),
  option_key text not null unique,
  name text not null,
  thumbnail_url text,
  texture_url text,
  config_json jsonb not null default '{}'::jsonb,
  supported_panels text[] not null default array['front', 'back'],
  active boolean not null default true,
  sort_order integer not null default 0
);

-- 4. Customization Options (colors, collars, sleeve types, fonts)
create table if not exists public.customization_options (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('color', 'collar', 'sleeve', 'font')),
  option_key text not null,
  label text not null,
  config_json jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  sort_order integer not null default 0,
  unique (category, option_key)
);

-- 5. Saved Designs (public_ref is shareable via server lookup or creator session)
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  public_ref text not null unique,
  product_id uuid references public.products (id) on delete set null,
  schema_version integer not null default 1 check (schema_version >= 1),
  config_json jsonb not null,
  preview_front_url text,
  preview_back_url text,
  created_at timestamptz not null default now()
);

-- 6. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  public_ref text not null unique,
  customer_name text not null,
  phone text not null,
  email text,
  address_json jsonb not null default '{}'::jsonb,
  status text not null default 'new_enquiry' check (
    status in (
      'new_enquiry',
      'quote_sent',
      'awaiting_payment',
      'paid',
      'in_production',
      'quality_check',
      'dispatched',
      'delivered',
      'cancelled',
      'refunded'
    )
  ),
  payment_status text not null default 'unpaid' check (
    payment_status in (
      'unpaid',
      'pending_verification',
      'paid',
      'failed',
      'refunded',
      'partially_refunded'
    )
  ),
  subtotal numeric(10, 2) not null default 0 check (subtotal >= 0),
  shipping_fee numeric(10, 2) not null default 0 check (shipping_fee >= 0),
  total numeric(10, 2) not null default 0 check (total >= 0),
  notes text not null default '',
  design_snapshot_json jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  design_id uuid references public.designs (id) on delete set null,
  size_breakdown_json jsonb not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null default 0 check (unit_price >= 0),
  line_total numeric(10, 2) not null default 0 check (line_total >= 0)
);

-- 8. Order Status History
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  old_status text,
  new_status text not null,
  note text not null default '',
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- Indexes for admin filtering and reference lookups
create index if not exists idx_orders_public_ref on public.orders (public_ref);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_designs_public_ref on public.designs (public_ref);

-- Updated_at trigger for orders
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute procedure public.touch_updated_at();

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.patterns enable row level security;
alter table public.customization_options enable row level security;
alter table public.designs enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;

-- Profiles: users read own profile; admins read all; no client role self-escalation
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Admins manage profiles"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- Products, Patterns, Customization Options: public reads active only; admins full access
create policy "Public read active products"
  on public.products for select
  using (active = true or public.is_admin());

create policy "Admins manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read active patterns"
  on public.patterns for select
  using (active = true or public.is_admin());

create policy "Admins manage patterns"
  on public.patterns for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read active options"
  on public.customization_options for select
  using (active = true or public.is_admin());

create policy "Admins manage options"
  on public.customization_options for all
  using (public.is_admin())
  with check (public.is_admin());

-- Designs: guests can insert validated design configs, but cannot list all designs; admins read all
create policy "Public insert designs"
  on public.designs for insert
  with check (schema_version >= 1 and config_json is not null);

create policy "Admins read and manage designs"
  on public.designs for all
  using (public.is_admin())
  with check (public.is_admin());

-- Orders, Order Items, Order Status History: NO public reads/updates; creation via Edge Function (service_role)
create policy "Admins read and manage orders"
  on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins read and manage order items"
  on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins read and manage order status history"
  on public.order_status_history for all
  using (public.is_admin())
  with check (public.is_admin());
