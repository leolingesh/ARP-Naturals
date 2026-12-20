-- Apply after private_store.sql. Preserve historical rows for verified admins.
revoke execute on function public.place_store_order(uuid,jsonb,jsonb),
  public.cancel_my_order(uuid), arp_private.place_store_order(uuid,jsonb,jsonb),
  arp_private.cancel_my_order(uuid) from public, anon, authenticated;
alter policy bill_read on public.store_orders using ((select arp_private.store_admin_verified()));
revoke insert on public.product_reviews from public, anon, authenticated;
notify pgrst, 'reload schema';
