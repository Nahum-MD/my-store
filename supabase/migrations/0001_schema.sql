-- =========================================================
-- 0001_schema.sql — Esquema inicial de la tienda
-- =========================================================

-- ---------- Extensiones ----------
create extension if not exists pg_trgm with schema extensions;

-- ---------- Tipos ----------
create type public.user_role as enum ('customer', 'admin');
create type public.order_status as enum ('paid', 'shipped', 'delivered', 'cancelled');

-- ---------- Función genérica para updated_at ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- PROFILES
-- =========================================================
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  role        public.user_role not null default 'customer',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Crea el perfil automáticamente cuando alguien se registra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ¿El usuario actual es admin?
-- security definer: lee profiles sin pasar por RLS (evita recursión en las políticas)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

-- =========================================================
-- CATEGORIES
-- =========================================================
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  created_at  timestamptz not null default now()
);

-- =========================================================
-- PRODUCTS
-- =========================================================
create table public.products (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references public.categories (id) on delete restrict,
  name         text not null,
  slug         text not null unique,
  description  text not null default '',
  price_cents  integer not null check (price_cents > 0),
  stock        integer not null default 0 check (stock >= 0),
  image_url    text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index products_category_id_idx on public.products (category_id);
create index products_name_trgm_idx on public.products using gin (name extensions.gin_trgm_ops);

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- =========================================================
-- ORDERS
-- =========================================================
create table public.orders (
  id                          uuid primary key default gen_random_uuid(),
  user_id                     uuid references public.profiles (id) on delete set null,
  status                      public.order_status not null default 'paid',
  total_cents                 integer not null check (total_cents >= 0),
  currency                    text not null default 'mxn',
  customer_email              text,
  stripe_checkout_session_id  text not null unique,
  stripe_payment_intent_id    text,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create index orders_user_id_created_at_idx on public.orders (user_id, created_at desc);

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

-- =========================================================
-- ORDER ITEMS
-- =========================================================
create table public.order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references public.orders (id) on delete cascade,
  product_id        uuid references public.products (id) on delete set null,
  product_name      text not null,
  unit_price_cents  integer not null check (unit_price_cents >= 0),
  quantity          integer not null check (quantity > 0),
  created_at        timestamptz not null default now()
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);

-- =========================================================
-- PRIVILEGIOS
-- GRANT decide qué tablas y columnas se pueden tocar;
-- RLS decide qué filas. El service role (webhook) no se ve afectado.
-- =========================================================
revoke all on public.profiles, public.categories, public.products,
              public.orders, public.order_items
from anon, authenticated;

grant select on public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;

grant select on public.profiles, public.orders, public.order_items to authenticated;
grant update (full_name) on public.profiles to authenticated;  -- nunca "role"
grant update (status)    on public.orders   to authenticated;  -- y RLS lo limita a admin

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table public.profiles    enable row level security;
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- ---------- profiles ----------
create policy "profiles: ver el propio o ser admin"
on public.profiles for select to authenticated
using ( id = (select auth.uid()) or (select public.is_admin()) );

create policy "profiles: editar el propio"
on public.profiles for update to authenticated
using ( id = (select auth.uid()) )
with check ( id = (select auth.uid()) );

-- ---------- categories ----------
create policy "categories: lectura pública"
on public.categories for select to anon, authenticated
using ( true );

create policy "categories: admin inserta"
on public.categories for insert to authenticated
with check ( (select public.is_admin()) );

create policy "categories: admin actualiza"
on public.categories for update to authenticated
using ( (select public.is_admin()) )
with check ( (select public.is_admin()) );

create policy "categories: admin borra"
on public.categories for delete to authenticated
using ( (select public.is_admin()) );

-- ---------- products ----------
create policy "products: activos públicos, todos para admin"
on public.products for select to anon, authenticated
using ( is_active or (select public.is_admin()) );

create policy "products: admin inserta"
on public.products for insert to authenticated
with check ( (select public.is_admin()) );

create policy "products: admin actualiza"
on public.products for update to authenticated
using ( (select public.is_admin()) )
with check ( (select public.is_admin()) );

create policy "products: admin borra"
on public.products for delete to authenticated
using ( (select public.is_admin()) );

-- ---------- orders ----------
-- Sin política de INSERT: solo el servidor (service role) crea pedidos.
create policy "orders: ver los propios o ser admin"
on public.orders for select to authenticated
using ( user_id = (select auth.uid()) or (select public.is_admin()) );

create policy "orders: admin actualiza estado"
on public.orders for update to authenticated
using ( (select public.is_admin()) )
with check ( (select public.is_admin()) );

-- ---------- order_items ----------
create policy "order_items: según su pedido"
on public.order_items for select to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_id
      and ( o.user_id = (select auth.uid()) or (select public.is_admin()) )
  )
);