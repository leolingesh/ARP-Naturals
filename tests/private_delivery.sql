begin;
do $$
declare r text:='ARP-'||upper(left(gen_random_uuid()::text,8)); k uuid:=gen_random_uuid(); a jsonb;
c jsonb:='{"name":"Test Customer","phone":"9000000000","address":"Test street","pincode":"600001"}';
begin
select jsonb_build_array(jsonb_build_object('id',id,'quantity',1,'price',price)) into a from public.store_products limit 1;
begin perform public.place_guest_delivery(r,k,a,c-'phone');raise exception 'unexpected';exception when others then assert sqlerrm='invalid delivery';end;
assert not exists(select from arp_private.guest_orders where ref=r);
assert public.place_guest_delivery(r,k,a,c)='new';
assert public.place_guest_delivery(r,k,a,c||'{"name":"Other"}'::jsonb)='new';
assert (select name='Test Customer' from arp_private.guest_delivery where ref=r);
assert not has_table_privilege('anon','arp_private.guest_delivery','SELECT');
assert not has_table_privilege('authenticated','arp_private.guest_delivery','SELECT');
assert not has_function_privilege('anon','public.shop_delivery(text,jsonb)','EXECUTE');
assert (public.guest_progress(jsonb_build_array(jsonb_build_object('ref',r,'token',k)))->r)='{"stage":"new","delivery":null}'::jsonb;
begin perform public.shop_delivery(r);raise exception 'unexpected';exception when others then assert sqlerrm='denied';end;
end $$;
rollback;
