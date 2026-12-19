-- Apply after fulfilment.sql. Only future status changes are checked.
begin;
create or replace function public.check_dispatch() returns trigger
language plpgsql set search_path='' as $$
declare
  stages text[] := array['New','Confirmed','Packed','Shipped','Delivered'];
begin
  if new.status is distinct from old.status then
    if array_position(stages,new.status) < array_position(stages,old.status) then
      raise exception 'Order status cannot move backwards';
    end if;
    if new.status in ('Shipped','Delivered') and
      (new.payment_status is distinct from 'Paid' or new.delivery_charge is null) then
      raise exception 'Verify payment before dispatch';
    end if;
  end if;
  return new;
end $$;
create or replace trigger check_dispatch before update of status on public.store_orders
 for each row execute function public.check_dispatch();
commit;
