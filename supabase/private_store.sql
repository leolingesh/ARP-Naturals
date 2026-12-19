-- Run once, atomically, after admin_mfa.sql. Keep arp_private outside the Data API.
create schema arp_private;
revoke all on schema arp_private from public, anon, authenticated;
grant usage on schema arp_private to anon, authenticated;

-- Existing policies retain their references to the original routines.
alter function public.read_reviews(text,integer) set schema arp_private;
alter function public.store_admin_verified() set schema arp_private;
alter function public.place_store_order(uuid,jsonb,jsonb) set schema arp_private;
alter function public.cancel_my_order(uuid) set schema arp_private;
revoke execute on all functions in schema arp_private from public, anon, authenticated;
grant execute on function arp_private.read_reviews(text,integer) to anon, authenticated;
grant execute on function arp_private.store_admin_verified(), arp_private.place_store_order(uuid,jsonb,jsonb), arp_private.cancel_my_order(uuid) to authenticated;

-- Preserve PostgREST argument names, defaults, result types and volatility.
create function public.read_reviews(pid text, start_at integer default 0) returns jsonb
language sql stable security invoker set search_path='' as $$
  select arp_private.read_reviews(pid,start_at)
$$;
create function public.store_admin_verified() returns boolean
language sql stable security invoker set search_path='' as $$
  select arp_private.store_admin_verified()
$$;
create function public.place_store_order(request_key uuid,delivery jsonb,basket jsonb)
returns public.store_orders language sql security invoker set search_path='' as $$
  select * from arp_private.place_store_order(request_key,delivery,basket)
$$;
create function public.cancel_my_order(order_id uuid) returns void
language sql security invoker set search_path='' as $$
  select arp_private.cancel_my_order(order_id)
$$;
revoke execute on function public.read_reviews(text,integer), public.store_admin_verified(), public.place_store_order(uuid,jsonb,jsonb), public.cancel_my_order(uuid) from public, anon, authenticated;
grant execute on function public.read_reviews(text,integer) to anon, authenticated;
grant execute on function public.store_admin_verified(), public.place_store_order(uuid,jsonb,jsonb), public.cancel_my_order(uuid) to authenticated;
create index if not exists product_reviews_buyer_idx on public.product_reviews(buyer);
alter policy bill_read on public.store_orders using (user_id=(select auth.uid()) or (select arp_private.store_admin_verified()));
notify pgrst, 'reload schema';
