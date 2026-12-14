-- NayaPay replaces SadaPay, and online payments get a percentage off the products
-- (not off delivery). Free delivery still depends on the price before the discount.

alter table public.store_settings
  add column online_discount_pct integer not null default 5 check (online_discount_pct between 0 and 100);
alter table public.orders add column discount integer not null default 0 check (discount >= 0);

alter table public.orders drop constraint orders_payment_method_check;
update public.orders set payment_method = 'nayapay' where payment_method = 'sadapay';
alter table public.orders add constraint orders_payment_method_check
  check (payment_method in ('cod', 'easypaisa', 'nayapay'));

create or replace function private.order_for_customer(o public.orders) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', o.id,
    'createdAt', o.created_at,
    'items', o.items,
    'totals', jsonb_build_object('subtotal', o.subtotal, 'discount', o.discount, 'delivery', o.delivery, 'total', o.total),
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

create or replace function public.place_order(order_input jsonb) returns jsonb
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
  v_discount integer := 0;
  v_delivery integer;
  v_total integer;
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
     or length(v_notes) > 1000 or v_method not in ('cod', 'easypaisa', 'nayapay') then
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

  if v_method <> 'cod' then
    v_discount := round(v_subtotal * cfg.online_discount_pct / 100.0);
  end if;
  v_delivery := case when v_subtotal >= cfg.free_over then 0 else cfg.delivery_fee end;
  v_total := v_subtotal - v_discount + v_delivery;

  -- Never charge a different amount from the one the customer saw.
  if (order_input->>'expectedTotal') is distinct from v_total::text then
    raise exception 'PRICE_CHANGED';
  end if;

  loop
    rnd := extensions.gen_random_bytes(7);
    v_id := 'HS-';
    for i in 0..6 loop
      v_id := v_id || substr(alphabet, get_byte(rnd, i) % length(alphabet) + 1, 1);
    end loop;
    begin
      insert into public.orders (id, items, subtotal, discount, delivery, total, customer_name, phone, email, city,
                                 address, notes, payment_method, payment_status)
      values (v_id, v_items, v_subtotal, v_discount, v_delivery, v_total, v_name, v_phone, v_email, v_city,
              v_address, v_notes, v_method, case when v_method = 'cod' then 'cod' else 'awaiting' end)
      returning * into result;
      exit;
    exception when unique_violation then
      null; -- That order number is taken; try another.
    end;
  end loop;

  return private.order_for_customer(result);
end;
$$;
