-- =========================================================
-- 0002_checkout.sql — Creación atómica e idempotente de pedidos
-- =========================================================

create or replace function public.create_order_from_checkout(
  p_stripe_checkout_session_id text,
  p_user_id                    uuid,
  p_total_cents                integer,
  p_currency                   text,
  p_items                      jsonb,
  p_customer_email             text default null,
  p_stripe_payment_intent_id   text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_item     jsonb;
begin
  insert into public.orders (
    user_id, status, total_cents, currency, customer_email,
    stripe_checkout_session_id, stripe_payment_intent_id
  )
  values (
    p_user_id, 'paid', p_total_cents, p_currency, p_customer_email,
    p_stripe_checkout_session_id, p_stripe_payment_intent_id
  )
  on conflict (stripe_checkout_session_id) do nothing
  returning id into v_order_id;

  -- El pedido ya existía: Stripe reenvió el evento. No duplicamos nada.
  if v_order_id is null then
    select id into v_order_id
    from public.orders
    where stripe_checkout_session_id = p_stripe_checkout_session_id;
    return v_order_id;
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    insert into public.order_items (order_id, product_id, product_name, unit_price_cents, quantity)
    values (
      v_order_id,
      -- Si el producto se borró después del pago, guardamos null en vez de fallar.
      (select p.id from public.products p where p.id = (v_item ->> 'product_id')::uuid),
      v_item ->> 'product_name',
      (v_item ->> 'unit_price_cents')::integer,
      (v_item ->> 'quantity')::integer
    );

    -- greatest(..., 0): el pago ya se cobró; si hubo una carrera por la última pieza,
    -- no hacemos fallar el pedido (se resolvería manualmente).
    update public.products
    set stock = greatest(stock - (v_item ->> 'quantity')::integer, 0)
    where id = (v_item ->> 'product_id')::uuid;
  end loop;

  return v_order_id;
end;
$$;

-- Solo el servidor (service role) puede ejecutarla.
revoke execute on function public.create_order_from_checkout(text, uuid, integer, text, jsonb, text, text)
  from public, anon, authenticated;
grant execute on function public.create_order_from_checkout(text, uuid, integer, text, jsonb, text, text)
  to service_role;