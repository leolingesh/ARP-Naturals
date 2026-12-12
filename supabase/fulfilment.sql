begin;
alter table public.store_orders
  add column delivery_charge numeric(10,2) check(delivery_charge between 0 and 99999999),
  add column payment_status text not null default 'Pending' check(payment_status in ('Pending','Paid','Refunded')),
  add column courier text not null default '' check(length(courier)<=100),
  add column tracking_id text not null default '' check(length(tracking_id)<=120),
  add column revision integer not null default 0,
  drop constraint store_orders_status_check,
  add constraint store_orders_status_check check(status in ('New','Confirmed','Packed','Shipped','Delivered','Cancelled'));

create function public.store_admin_verified() returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->'app_metadata'->>'store_role'='admin' and
   (auth.jwt()->>'aal'='aal2' or not exists
      (select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified')),false)
$$;
revoke all on function public.store_admin_verified() from public;
grant execute on function public.store_admin_verified() to authenticated;
alter policy product_add on public.store_products with check(public.store_admin_verified());
alter policy product_edit on public.store_products using(public.store_admin_verified());
alter policy bill_read on public.store_orders using(user_id=auth.uid() or public.store_admin_verified());
alter policy order_update on public.store_orders using(public.store_admin_verified());

create function public.check_store_change() returns trigger language plpgsql set search_path='' as $$
begin
 if old.status='Cancelled' then raise exception 'Order already cancelled'; end if;
 if old.payment_status<>'Pending' and new.delivery_charge is distinct from old.delivery_charge then
   raise exception 'Cannot change a settled bill'; end if;
 if new.payment_status<>old.payment_status and not
   ((old.payment_status='Pending' and new.payment_status='Paid' and new.delivery_charge is not null)
    or (old.payment_status='Paid' and new.payment_status='Refunded')) then
   raise exception 'Review the delivery charge and payment status'; end if;
 if new.status='Cancelled' then
   if old.status in ('Shipped','Delivered') or new.payment_status='Paid' then
     raise exception 'Only unshipped, unpaid or refunded orders can be cancelled'; end if;
   perform 1 from public.store_products where id in
     (select item->>'id' from jsonb_array_elements(old.items) item) order by id for update;
   update public.store_products p set stock=stock+(item->>'quantity')::integer
     from jsonb_array_elements(old.items) item where p.id=item->>'id';
 end if;
 new.revision := old.revision+1;
 return new;
end $$;
create trigger check_store_change before update on public.store_orders
 for each row execute function public.check_store_change();
grant update(delivery_charge,payment_status,courier,tracking_id) on public.store_orders to authenticated;

create function public.cancel_my_order(order_id uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.store_orders set status='Cancelled'
 where id=order_id and user_id=auth.uid() and status='New'
   and delivery_charge is null and payment_status='Pending';
 if not found then raise exception 'Contact the shop to cancel this order'; end if;
end $$;
revoke all on function public.cancel_my_order(uuid) from public;
grant execute on function public.cancel_my_order(uuid) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('store-photos','store-photos',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy store_photo_add on storage.objects for insert to authenticated
 with check(bucket_id='store-photos' and public.store_admin_verified());
commit;
