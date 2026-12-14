-- Chamra store: orders, manual payments (Easypaisa / SadaPay) and the admin area.
--
-- Customers never read or write tables directly. They can only call:
--   place_order, track_order, submit_payment_proof
-- Admins (emails listed in private.admin_emails) sign in and manage orders.

create schema if not exists private;
revoke all on schema private from public;

-- ---------- Tables ----------

-- Prices the server trusts. Kept in step with src/data/products.js using the
-- "Update prices" button on the admin page.
create table public.store_products (
  id text primary key,
  sku text not null,
  name text not null,
  image text not null,
  price integer not null check (price > 0),
  status text not null check (status in ('in-stock', 'pre-order', 'sold-out')),
  engravable boolean not null default false
);

create table public.store_settings (
  id integer primary key default 1 check (id = 1),
  delivery_fee integer not null check (delivery_fee >= 0),
  free_over integer not null check (free_over >= 0),
  engraving_price integer not null check (engraving_price >= 0)
);

create table public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  items jsonb not null,
  subtotal integer not null,
  delivery integer not null,
  total integer not null,
  customer_name text not null,
  phone text not null,
  email text not null default '',
  city text not null,
  address text not null,
  notes text not null default '',
  payment_method text not null check (payment_method in ('cod', 'easypaisa', 'sadapay')),
  -- cod: pay the courier. awaiting: no screenshot yet. review: screenshot to check.
  payment_status text not null check (payment_status in ('cod', 'awaiting', 'review', 'paid', 'rejected')),
  order_status text not null default 'placed'
    check (order_status in ('placed', 'confirmed', 'dispatched', 'delivered', 'cancelled')),
  proof_path text,
  proof_at timestamptz,
  tracking_no text not null default '',
  customer_message text not null default '',
  -- Secret folder name for this order's screenshots, given only to the customer.
  upload_token uuid not null default gen_random_uuid() unique
);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_phone_idx on public.orders (phone, created_at desc);

create table private.admin_emails (email text primary key check (email = lower(email)));

alter table public.store_products enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;
alter table private.admin_emails enable row level security;

-- ---------- Admin check ----------

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from auth.users u
    join private.admin_emails a on a.email = lower(u.email)
    where u.id = (select auth.uid()) and u.email_confirmed_at is not null
  );
$$;

-- An upload is allowed only into the folder of an order still waiting for payment.
create function private.can_upload_proof(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.orders o
    where o.upload_token::text = split_part(object_name, '/', 1)
      and o.payment_status in ('awaiting', 'rejected')
      and o.order_status <> 'cancelled'
  ) and (
    select count(*) from storage.objects s
    where s.bucket_id = 'payment-proofs'
      and s.name like split_part(object_name, '/', 1) || '/%'
  ) < 10;
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.can_upload_proof(text) from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.can_upload_proof(text) to anon, authenticated;

-- ---------- Table access: admins only ----------

revoke all on public.orders, public.store_products, public.store_settings from anon, authenticated;
grant select on public.orders to authenticated;
grant update (payment_status, order_status, tracking_no, customer_message) on public.orders to authenticated;
grant select, insert, update, delete on public.store_products to authenticated;
grant select, insert, update on public.store_settings to authenticated;

create policy "Admins read orders" on public.orders
  for select to authenticated using ((select private.is_admin()));
create policy "Admins update orders" on public.orders
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage products" on public.store_products
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage settings" on public.store_settings
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------- Payment screenshots: private bucket ----------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 8388608, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Customers upload payment proof" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'payment-proofs' and private.can_upload_proof(name));
create policy "Admins view payment proofs" on storage.objects
  for select to authenticated
  using (bucket_id = 'payment-proofs' and (select private.is_admin()));

-- ---------- What customers can call ----------

-- What a customer may see about their own order.
create function private.order_for_customer(o public.orders) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', o.id,
    'createdAt', o.created_at,
    'items', o.items,
    'totals', jsonb_build_object('subtotal', o.subtotal, 'delivery', o.delivery, 'total', o.total),
    'customer', jsonb_build_object('name', o.customer_name, 'phone', o.phone, 'city', o.city, 'address', o.address),
    'paymentMethod', o.payment_method,
    'paymentStatus', o.payment_status,
    'orderStatus', o.order_status,
    'trackingNo', o.tracking_no,
    'message', o.customer_message,
    'uploadToken', case when o.payment_status in ('awaiting', 'rejected') and o.order_status <> 'cancelled'
      then o.upload_token end
  );
$$;
revoke all on function private.order_for_customer(public.orders) from public;

create function public.place_order(order_input jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  cfg public.store_settings;
  prod public.store_products;
  line jsonb;
  v_items jsonb := '[]'::jsonb;
  v_qty integer;
  v_engraving text;
  v_line integer;
  v_subtotal integer := 0;
  v_delivery integer;
  v_name text := trim(coalesce(order_input->>'name', ''));
  v_phone text := coalesce(order_input->>'phone', '');
  v_email text := trim(coalesce(order_input->>'email', ''));
  v_city text := trim(coalesce(order_input->>'city', ''));
  v_address text := trim(coalesce(order_input->>'address', ''));
  v_notes text := trim(coalesce(order_input->>'notes', ''));
  v_method text := coalesce(order_input->>'paymentMethod', '');
  v_id text;
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  rnd bytea;
  result public.orders;
begin
  if length(v_name) not between 3 and 100 or v_phone !~ '^03[0-9]{9}$' or length(v_email) > 200
     or length(v_city) not between 2 and 60 or length(v_address) not between 10 and 500
     or length(v_notes) > 1000 or v_method not in ('cod', 'easypaisa', 'sadapay') then
    raise exception 'INVALID_DETAILS';
  end if;
  if jsonb_typeof(order_input->'items') is distinct from 'array'
     or jsonb_array_length(order_input->'items') not between 1 and 40 then
    raise exception 'INVALID_ITEMS';
  end if;
  if (select count(*) from public.orders
      where phone = v_phone and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'TOO_MANY_ORDERS';
  end if;

  select * into strict cfg from public.store_settings where id = 1;

  for line in select * from jsonb_array_elements(order_input->'items') loop
    select * into prod from public.store_products where id = line->>'productId';
    if not found or prod.status = 'sold-out' then raise exception 'ITEM_UNAVAILABLE'; end if;
    if coalesce(line->>'qty', '') !~ '^[0-9]{1,2}$' then raise exception 'INVALID_ITEMS'; end if;
    v_qty := (line->>'qty')::integer;
    v_engraving := trim(coalesce(line->>'engraving', ''));
    if v_qty not between 1 and 10 or length(v_engraving) > 12
       or (v_engraving <> '' and not prod.engravable) then
      raise exception 'INVALID_ITEMS';
    end if;
    v_line := (prod.price + case when v_engraving <> '' then cfg.engraving_price else 0 end) * v_qty;
    v_subtotal := v_subtotal + v_line;
    v_items := v_items || jsonb_build_object(
      'productId', prod.id, 'name', prod.name, 'sku', prod.sku, 'image', prod.image,
      'qty', v_qty, 'engraving', v_engraving, 'lineTotal', v_line);
  end loop;

  v_delivery := case when v_subtotal >= cfg.free_over then 0 else cfg.delivery_fee end;

  -- Never charge a different amount from the one the customer saw.
  if (order_input->>'expectedTotal') is distinct from (v_subtotal + v_delivery)::text then
    raise exception 'PRICE_CHANGED';
  end if;

  loop
    rnd := extensions.gen_random_bytes(7);
    v_id := 'CH-';
    for i in 0..6 loop
      v_id := v_id || substr(alphabet, get_byte(rnd, i) % length(alphabet) + 1, 1);
    end loop;
    begin
      insert into public.orders (id, items, subtotal, delivery, total, customer_name, phone, email, city,
                                 address, notes, payment_method, payment_status)
      values (v_id, v_items, v_subtotal, v_delivery, v_subtotal + v_delivery, v_name, v_phone, v_email, v_city,
              v_address, v_notes, v_method, case when v_method = 'cod' then 'cod' else 'awaiting' end)
      returning * into result;
      exit;
    exception when unique_violation then
      -- That order number is taken; try another.
    end;
  end loop;

  return private.order_for_customer(result);
end;
$$;

-- Needs both the order number and the phone number used at checkout.
create function public.track_order(order_id text, order_phone text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select private.order_for_customer(o) from public.orders o
  where o.id = upper(trim(order_id)) and o.phone = order_phone;
$$;

-- Called after the screenshot has uploaded: moves the order to "checking payment".
create function public.submit_payment_proof(order_id text, order_phone text, file_path text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  result public.orders;
begin
  update public.orders o
  set proof_path = file_path, proof_at = now(), payment_status = 'review', customer_message = ''
  where o.id = upper(trim(order_id)) and o.phone = order_phone
    and o.payment_status in ('awaiting', 'rejected')
    and o.order_status <> 'cancelled'
    and split_part(file_path, '/', 1) = o.upload_token::text
    and exists (select 1 from storage.objects s where s.bucket_id = 'payment-proofs' and s.name = file_path)
  returning * into result;
  if not found then raise exception 'PROOF_NOT_ACCEPTED'; end if;
  return private.order_for_customer(result);
end;
$$;

revoke all on function public.place_order(jsonb) from public;
revoke all on function public.track_order(text, text) from public;
revoke all on function public.submit_payment_proof(text, text, text) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated;
grant execute on function public.submit_payment_proof(text, text, text) to anon, authenticated;
