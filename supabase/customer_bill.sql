alter table arp_private.guest_delivery
 add column bill_tamil boolean not null default false,
 add column bill_date text,
 add column item_ids jsonb;

create or replace function public.place_guest_delivery(p_ref text,p_token uuid,p_items jsonb,p_customer jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare result text;
begin
 if jsonb_typeof(p_customer) is distinct from 'object' or pg_column_size(p_customer)>4096 then raise exception 'invalid delivery';end if;
 result:=public.submit_guest(p_ref,p_token,p_items);
 insert into arp_private.guest_delivery(ref,name,phone,address,pincode,bill_tamil,bill_date,item_ids)
 values(p_ref,p_customer->>'name',p_customer->>'phone',p_customer->>'address',p_customer->>'pincode',
 coalesce(p_customer->>'bill_tamil'='true',false),
 case when p_customer->>'bill_date' ~ '^[0-3][0-9]/[01][0-9]/20[0-9]{2}$' then p_customer->>'bill_date' end,
 (select jsonb_agg(item->>'id' order by pos) from jsonb_array_elements(p_items) with ordinality x(item,pos)))
 on conflict(ref) do nothing;
 return result;
exception when check_violation or not_null_violation or string_data_right_truncation then raise exception 'invalid delivery';
end $$;

create or replace function public.shop_delivery(p_ref text,p_missing jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not arp_private.store_admin_verified() then raise exception 'denied';end if;
 if p_missing is not null then raise exception 'read only';end if;
 return coalesce((select to_jsonb(d)-'ref' from arp_private.guest_delivery d where ref=p_ref),'{}'::jsonb);
end $$;
revoke all on function public.place_guest_delivery(text,uuid,jsonb,jsonb),public.shop_delivery(text,jsonb) from public,anon,authenticated;
grant execute on function public.place_guest_delivery(text,uuid,jsonb,jsonb) to anon,authenticated;
grant execute on function public.shop_delivery(text,jsonb) to authenticated;
notify pgrst,'reload schema';
