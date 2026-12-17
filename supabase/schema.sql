-- FEGE store: tables, security rules and functions. Safe to run more than once.

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null check (char_length(name) between 1 and 120),
  price numeric(10, 2) not null check (price >= 0),
  category text not null default 'Tops',
  image_url text not null default '',
  image_position text not null default 'center',
  variants jsonb not null default '[]'::jsonb,
  spotlight jsonb,
  is_sold_out boolean not null default false,
  is_new boolean not null default false,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  tag text not null default '',
  code text not null default '',
  coordinates text not null default '',
  is_wide boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  items jsonb not null,
  total numeric(12, 2) not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'delivered', 'cancelled')),
  note text not null default '' check (char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

create table if not exists public.restock_requests (
  id uuid primary key default gen_random_uuid(),
  product_id text references public.products (id) on delete set null,
  product_name text not null,
  is_handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists restock_created_at_idx on public.restock_requests (created_at desc);

-- Who counts as an admin ------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Security rules: visitors read published content, only admins change anything --

alter table public.admins enable row level security;
alter table public.products enable row level security;
alter table public.gallery_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders enable row level security;
alter table public.restock_requests enable row level security;

grant select on public.products, public.gallery_items, public.site_settings to anon, authenticated;
grant insert, update, delete on public.products, public.gallery_items, public.site_settings to authenticated;
grant select, update, delete on public.orders, public.restock_requests to authenticated;
revoke all on public.orders, public.restock_requests from anon;
revoke all on public.admins from anon, authenticated;

drop policy if exists "read published products" on public.products;
create policy "read published products" on public.products for select using (is_published or (select public.is_admin()));
drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "read published gallery" on public.gallery_items;
create policy "read published gallery" on public.gallery_items for select using (is_published or (select public.is_admin()));
drop policy if exists "admins manage gallery" on public.gallery_items;
create policy "admins manage gallery" on public.gallery_items for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "read settings" on public.site_settings;
create policy "read settings" on public.site_settings for select using (true);
drop policy if exists "admins manage settings" on public.site_settings;
create policy "admins manage settings" on public.site_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "admins manage orders" on public.orders;
create policy "admins manage orders" on public.orders for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "admins manage restocks" on public.restock_requests;
create policy "admins manage restocks" on public.restock_requests for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Called by the shop. Prices and names come from the products table, never from
-- the customer's browser. p_items: [{"product_id", "variant", "quantity"}]

create or replace function public.place_order(p_reference text, p_items jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_line jsonb;
  v_product public.products;
  v_variant text;
  v_quantity integer;
  v_items jsonb := '[]'::jsonb;
  v_total numeric := 0;
begin
  if p_reference is null or p_reference !~ '^FG-[A-Z0-9]{8}$' then
    raise exception 'invalid reference';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'invalid items';
  end if;
  if jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'invalid items';
  end if;
  -- Flood guard: the endpoint is public.
  if (select count(*) from public.orders where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'too many orders';
  end if;

  for v_line in select value from jsonb_array_elements(p_items) loop
    if coalesce(v_line ->> 'quantity', '') !~ '^[0-9]{1,3}$' then
      raise exception 'invalid quantity';
    end if;
    v_quantity := (v_line ->> 'quantity')::integer;
    if v_quantity < 1 then
      raise exception 'invalid quantity';
    end if;

    select * into v_product from public.products where id = v_line ->> 'product_id' and is_published;
    if not found then
      raise exception 'unknown product';
    end if;

    v_variant := v_line ->> 'variant';
    if v_variant is not null and not exists (
      select 1 from jsonb_array_elements(v_product.variants) v where v.value ->> 'label' = v_variant
    ) then
      raise exception 'unknown variant';
    end if;

    v_items := v_items || jsonb_build_object(
      'product_id', v_product.id, 'name', v_product.name, 'variant', v_variant,
      'price', v_product.price, 'quantity', v_quantity
    );
    v_total := v_total + v_product.price * v_quantity;
  end loop;

  insert into public.orders (reference, items, total) values (p_reference, v_items, v_total)
  on conflict (reference) do nothing;
end;
$$;

create or replace function public.request_restock(p_product_id text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.restock_requests where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'too many requests';
  end if;
  insert into public.restock_requests (product_id, product_name)
  select id, name from public.products where id = p_product_id and is_published and is_sold_out;
end;
$$;

-- Admin helpers. These run with the caller's own rights, so the rules above apply.

create or replace function public.reorder_products(p_ids text[])
returns void language sql set search_path = ''
as $$
  update public.products p set sort_order = o.position
  from unnest(p_ids) with ordinality as o (id, position) where p.id = o.id;
$$;

create or replace function public.reorder_gallery(p_ids uuid[])
returns void language sql set search_path = ''
as $$
  update public.gallery_items g set sort_order = o.position
  from unnest(p_ids) with ordinality as o (id, position) where g.id = o.id;
$$;

create or replace function public.admin_stats()
returns jsonb language sql stable set search_path = ''
as $$
  select jsonb_build_object(
    'orders', (select count(*) from public.orders where status <> 'cancelled'),
    'pending', (select count(*) from public.orders where status = 'pending'),
    'sales', (select coalesce(sum(total), 0) from public.orders where status in ('paid', 'delivered')),
    'sales_30d', (select coalesce(sum(total), 0) from public.orders
      where status in ('paid', 'delivered') and created_at > now() - interval '30 days'),
    'restocks', (select count(*) from public.restock_requests where not is_handled),
    'top', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (
      select max(i.value ->> 'name') as name, sum((i.value ->> 'quantity')::integer) as quantity
      from public.orders o, jsonb_array_elements(o.items) i
      where o.status <> 'cancelled'
      group by i.value ->> 'product_id' order by quantity desc, name limit 5) t)
  );
$$;

revoke execute on function public.is_admin() from public;
revoke execute on function public.place_order(text, jsonb) from public;
revoke execute on function public.request_restock(text) from public;
revoke execute on function public.reorder_products(text[]) from public, anon;
revoke execute on function public.reorder_gallery(uuid[]) from public, anon;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.place_order(text, jsonb) to anon, authenticated;
grant execute on function public.request_restock(text) to anon, authenticated;
grant execute on function public.reorder_products(text[]) to authenticated;
grant execute on function public.reorder_gallery(uuid[]) to authenticated;
grant execute on function public.admin_stats() to authenticated;

-- Photo storage ----------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
