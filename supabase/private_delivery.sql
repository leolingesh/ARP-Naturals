create table arp_private.guest_delivery(
 ref text primary key references arp_private.guest_orders(ref) on delete cascade,
 name text not null check(char_length(btrim(name)) between 1 and 80 and name !~ '[[:cntrl:]]'),
 phone text not null check(phone ~ '^[6-9][0-9]{9}$'),
 address text not null check(char_length(btrim(address)) between 6 and 350 and address !~ '[[:cntrl:]]'),
 pincode text not null check(pincode ~ '^[1-9][0-9]{5}$')
);
alter table arp_private.guest_delivery enable row level security;
revoke all on arp_private.guest_delivery from public,anon,authenticated;

create function public.place_guest_delivery(p_ref text,p_token uuid,p_items jsonb,p_customer jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare result text;
begin
 if jsonb_typeof(p_customer) is distinct from 'object' or pg_column_size(p_customer)>4096 then raise exception 'invalid delivery';end if;
 result:=public.submit_guest(p_ref,p_token,p_items);
 insert into arp_private.guest_delivery(ref,name,phone,address,pincode)
 values(p_ref,p_customer->>'name',p_customer->>'phone',p_customer->>'address',p_customer->>'pincode')
 on conflict(ref) do nothing;
 return result;
exception when check_violation or not_null_violation or string_data_right_truncation then raise exception 'invalid delivery';
end $$;

create function public.shop_delivery(p_ref text,p_missing jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not arp_private.store_admin_verified() then raise exception 'denied';end if;
 if p_missing is not null then
  insert into arp_private.guest_delivery(ref,name,phone,address,pincode)
  values(p_ref,p_missing->>'name',p_missing->>'phone',p_missing->>'address',p_missing->>'pincode');
 end if;
 return coalesce((select to_jsonb(d)-'ref' from arp_private.guest_delivery d where ref=p_ref),'{}'::jsonb);
end $$;
revoke all on function public.place_guest_delivery(text,uuid,jsonb,jsonb),public.shop_delivery(text,jsonb) from public,anon,authenticated;
grant execute on function public.place_guest_delivery(text,uuid,jsonb,jsonb) to anon,authenticated;
grant execute on function public.shop_delivery(text,jsonb) to authenticated;
notify pgrst,'reload schema';
