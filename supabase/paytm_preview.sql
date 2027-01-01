-- Isolated staging database ONLY. Never install against live sales.
begin;
-- Keep the paid event in the same transaction as its ledger entry.
create table public.preview_alerts(
 id bigint generated always as identity primary key,
 ref text not null, event text not null, created timestamptz default now(),
 sent boolean default false, unique(ref,event)
);
alter table public.preview_alerts enable row level security;
revoke all on public.preview_alerts from anon,authenticated,public;
grant select,update(sent) on public.preview_alerts to service_role;
create function arp_private.queue_preview_alert() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or new.stage is distinct from old.stage then
   if new.stage in ('new','paid','refunded','cancelled') then
     insert into public.preview_alerts(ref,event) values(new.ref,new.stage) on conflict do nothing;
   end if;
 end if;
 return new;
end $$;
create trigger preview_events after insert or update of stage on arp_private.guest_orders for each row execute function arp_private.queue_preview_alert();
create table arp_private.pg_attempts(
 ref text primary key references arp_private.guest_orders(ref),
 attempt integer not null default 0, state text not null default 'idle',
 amount numeric(10,2) not null, changed timestamptz default now()
);
create function arp_private.prevent_pending_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select from arp_private.pg_attempts where ref=old.ref and state='pending')
 and (new.stage,new.delivery,new.subtotal) is distinct from (old.stage,old.delivery,old.subtotal)
 then raise exception 'Check pending payment first'; end if;
 return new;
end $$;
create trigger payment_lock before update on arp_private.guest_orders for each row execute function arp_private.prevent_pending_change();

create function public.preview_payment(p_ref text,p_token uuid,p_action text,p_attempt int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare g arp_private.guest_orders; a arp_private.pg_attempts;
begin
 select * into strict g from arp_private.guest_orders where ref=p_ref and proof=sha256(uuid_send(p_token)) for update;
 if g.stage<>'confirmed' or g.delivery is null then raise exception 'not payable'; end if;
 insert into arp_private.pg_attempts(ref,amount) values(g.ref,g.subtotal+g.delivery) on conflict do nothing;
 select * into strict a from arp_private.pg_attempts where ref=g.ref for update;
 if a.amount<>g.subtotal+g.delivery then raise exception 'changed total'; end if;
 if p_action='start' and a.state in ('idle','failed') and a.attempt=p_attempt then
   update arp_private.pg_attempts set state='pending',attempt=attempt+1,changed=now() where ref=g.ref returning * into a;
 elsif p_action in ('success','failure') and a.state='pending' and a.attempt=p_attempt then
   update arp_private.pg_attempts set state=case when p_action='success' then 'paid' else 'failed' end,changed=now() where ref=g.ref returning * into a;
   if a.state='paid' then
     insert into public.whatsapp_sales(bill_ref,amount,tracked) values(g.ref,a.amount,true);
     update arp_private.guest_orders set stage='paid',changed=now(),actor=null where ref=g.ref;
   end if;
 elsif p_action is distinct from 'read' then raise exception 'refresh'; end if;
 return jsonb_build_object('id',a.ref,'state',a.state,'total',a.amount,'attempt',a.attempt);
end $$;
revoke all on function public.preview_payment(text,uuid,text,int) from public,anon,authenticated;
grant execute on function public.preview_payment(text,uuid,text,int) to service_role;
create function public.receipt_snapshot(p_ref text,p_token uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('items',items,'subtotal',subtotal,'created',created,'stage',stage,'delivery',delivery)
 from arp_private.guest_orders where ref=p_ref and proof=sha256(uuid_send(p_token)) and stage in ('paid','shipped','delivered','refunded')
$$;
revoke all on function public.receipt_snapshot(text,uuid) from public;
grant execute on function public.receipt_snapshot(text,uuid) to anon,authenticated;
commit;
