-- Run after guest_tracking.sql in the SQL editor. All test writes roll back.
begin;
do $$ declare k uuid:=gen_random_uuid(); r text:='ARP-'||upper(left(gen_random_uuid()::text,8)); a jsonb;begin
select jsonb_build_array(jsonb_build_object('id',id,'quantity',2,'price',price)) into a from public.store_products limit 1;
assert public.submit_guest(r,k,a)='new';assert public.submit_guest(r,k,a)='new';
assert public.guest_progress(jsonb_build_array(jsonb_build_object('ref',r,'token',k)))->r->>'stage'='new';
assert public.guest_progress(jsonb_build_array(jsonb_build_object('ref',r,'token',gen_random_uuid())))='{}'::jsonb;
assert not has_function_privilege('anon','public.shop_queue(integer,text)','EXECUTE');
assert not has_table_privilege('authenticated','arp_private.guest_orders','SELECT');
begin perform public.shop_advance(r,'new','paid',0);raise exception 'unexpected';exception when others then assert sqlerrm='denied';end;
end $$;rollback;
