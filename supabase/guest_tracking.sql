alter table public.whatsapp_sales add column tracked boolean not null default false;
create table arp_private.guest_orders(
 ref text primary key check (ref ~ '^ARP-[A-F0-9]{8}$'),
 proof bytea not null, items jsonb not null,
 subtotal numeric(10,2) not null check(subtotal>0 and subtotal<=9999999),
 delivery numeric(10,2), stage text not null default 'new' check(stage in ('new','confirmed','paid','shipped','delivered','cancelled','refunded')),
 created timestamptz not null default now(), changed timestamptz not null default now(),
 actor uuid, source_hash bytea
);
alter table arp_private.guest_orders enable row level security;
revoke all on arp_private.guest_orders from public,anon,authenticated;
create index guest_created on arp_private.guest_orders(created desc);
create index guest_source on arp_private.guest_orders(source_hash,created);
create function public.submit_guest(p_ref text,p_token uuid,p_items jsonb) returns text
language plpgsql security definer set search_path='' as $$
declare
 h bytea:=sha256(uuid_send(p_token));
 ip bytea:=sha256(convert_to(coalesce(current_setting('request.headers',true)::jsonb->>'cf-connecting-ip',split_part(current_setting('request.headers',true)::jsonb->>'x-forwarded-for',',',1),'unknown'),'UTF8'));
 lines jsonb; total numeric; old arp_private.guest_orders;
begin
 if p_ref is null or p_ref !~ '^ARP-[A-F0-9]{8}$' or h is null or jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 100 or pg_column_size(p_items)>30000 then raise exception 'invalid'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_ref,0));
 select * into old from arp_private.guest_orders where ref=p_ref;
 if found then
   if old.proof=h then return old.stage; end if;
   raise exception 'reference conflict';
 end if;
 if exists(select from public.whatsapp_sales where bill_ref=p_ref) then raise exception 'reference conflict'; end if;
 perform pg_advisory_xact_lock(hashtextextended(encode(ip,'hex'),1));
 if (select count(*) from arp_private.guest_orders where source_hash=ip and created>now()-interval '5 minutes')>=15 then raise exception 'too many orders';end if;
 select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'quantity',i.quantity,'price',s.price,'weight',s.weight)),sum(s.price*i.quantity)
 into lines,total from jsonb_to_recordset(p_items) as i(id text,quantity int,price numeric)
 join public.store_products s on s.id=i.id and i.price=s.price
 where i.quantity>0
 having count(*)=jsonb_array_length(p_items) and count(distinct s.id)=count(*);
 if lines is null then raise exception 'check catalog';end if;
 insert into arp_private.guest_orders(ref,proof,items,subtotal,source_hash) values(p_ref,h,lines,total,ip);
 update arp_private.guest_orders set source_hash=null where created<now()-interval '1 day' and source_hash is not null;
 return 'new';
end $$;
create function public.guest_progress(p_keys jsonb) returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(g.ref,jsonb_build_object('stage',g.stage,'delivery',g.delivery)),'{}')
 from (select * from jsonb_to_recordset(p_keys) as k(ref text,token uuid) limit 100) k
 join arp_private.guest_orders g on g.ref=k.ref and g.proof=sha256(uuid_send(k.token))
$$;
create function public.shop_queue(p_page int,p_search text) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not arp_private.store_admin_verified() then raise exception 'denied'; end if;
 return (select coalesce(jsonb_agg(q),'[]') from (
 select ref,stage,created,items,subtotal,delivery from arp_private.guest_orders
 where ref like '%'||upper(left(trim(p_search),12))||'%'
 order by created desc,ref limit 25 offset greatest(0,p_page)*25) q);
end $$;
create function public.shop_advance(p_ref text,p_expected text,p_stage text,p_delivery numeric)
returns text language plpgsql security definer set search_path='' as $$
declare g arp_private.guest_orders;
begin
 if not arp_private.store_admin_verified() then raise exception 'denied';end if;
 select * into strict g from arp_private.guest_orders where ref=p_ref for update;
 if g.stage is distinct from p_expected or p_stage is null or (g.stage||':'||p_stage) not in
 ('new:confirmed','new:cancelled','confirmed:paid','confirmed:cancelled','paid:shipped','shipped:delivered','paid:refunded','shipped:refunded','delivered:refunded') then raise exception 'refresh';end if;
 if p_stage='confirmed' then
  if p_delivery is null or p_delivery not between 0 and 99999 or round(p_delivery,2)<>p_delivery or g.subtotal+p_delivery>9999999 then raise exception 'check delivery';end if;
  g.delivery:=p_delivery;
 elsif p_stage='paid' then
  insert into public.whatsapp_sales(bill_ref,amount,tracked) values(g.ref,g.subtotal+g.delivery,true);
 elsif p_stage='refunded' then
  update public.whatsapp_sales set payment_status='Refunded' where bill_ref=g.ref and payment_status='Paid';
  if not found then raise exception 'check sales'; end if;
 end if;
 update arp_private.guest_orders set stage=p_stage,delivery=g.delivery,changed=now(),actor=auth.uid() where ref=g.ref;
 return p_stage;
end $$;
-- Prevent the manual ledger from diverging from tracked orders.
create function arp_private.guard_guest_sale() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(new.bill_ref,0));
 if exists(select from arp_private.guest_orders where ref=new.bill_ref) then raise exception 'Use Orders'; end if;
 return new;
end $$;
create trigger guest_sale_guard before insert or update on public.whatsapp_sales for each row when (current_user='authenticated') execute function arp_private.guard_guest_sale();
revoke all on function public.submit_guest(text,uuid,jsonb),public.guest_progress(jsonb),public.shop_queue(int,text),public.shop_advance(text,text,text,numeric) from public,anon,authenticated;
grant execute on function public.submit_guest(text,uuid,jsonb),public.guest_progress(jsonb) to anon,authenticated;
grant execute on function public.shop_queue(int,text),public.shop_advance(text,text,text,numeric) to authenticated;
notify pgrst,'reload schema';
