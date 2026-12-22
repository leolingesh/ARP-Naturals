-- Keep shop_queue available for open tabs running the previous client.
create or replace function public.shop_queue_page(p_page integer,p_search text,p_stage text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare needle text:=upper(left(trim(coalesce(p_search,'')),12));
begin
 if arp_private.store_admin_verified() is not true then raise exception 'denied'; end if;
 if p_stage is null or p_stage not in ('queue','confirmed','paid','shipped','delivered') then
  raise exception 'invalid stage';
 end if;
 return (
  with searched as (
   select ref,stage,created from arp_private.guest_orders
   where needle='' or strpos(ref,needle)>0
  ), matches as (
   select * from searched where stage=case when p_stage='queue' then 'new' else p_stage end
  ), page as (
   select ref,created from matches order by created desc,ref limit 25 offset greatest(0,p_page)::bigint*25
  )
  select jsonb_build_object(
   'total',(select count(*) from matches),'all_orders',count(*),'new',count(*) filter(where stage='new'),
   'confirmed',count(*) filter(where stage='confirmed'),'paid',count(*) filter(where stage='paid'),
   'rows',(select coalesce(jsonb_agg(q order by q.created desc,q.ref),'[]'::jsonb)
     from (select ref,stage,created,items,subtotal,delivery from arp_private.guest_orders
           join page using(ref,created)) q)
  ) from searched
 );
end $$;
revoke all on function public.shop_queue_page(integer,text,text) from public,anon,authenticated;
grant execute on function public.shop_queue_page(integer,text,text) to authenticated;
notify pgrst,'reload schema';
