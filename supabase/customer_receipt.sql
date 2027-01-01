create or replace function public.receipt_snapshot(p_ref text,p_token uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('items',items,'subtotal',subtotal,'created',created,'stage',stage,'delivery',delivery)
 from arp_private.guest_orders where ref=p_ref and proof=sha256(uuid_send(p_token)) and stage in ('paid','shipped','delivered','refunded')
$$;
revoke all on function public.receipt_snapshot(text,uuid) from public;
grant execute on function public.receipt_snapshot(text,uuid) to anon,authenticated;
