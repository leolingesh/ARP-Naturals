create table public.whatsapp_sales (
  bill_ref text primary key check (bill_ref ~ '^ARP-[A-F0-9]{8}$'),
  amount numeric(10,2) not null check(amount > 0 and amount <= 9999999),
  created_at timestamptz not null default now(),
  payment_status text not null default 'Paid' check(payment_status in ('Paid','Refunded','Void'))
);
alter table public.whatsapp_sales enable row level security;
revoke all on public.whatsapp_sales from public,anon,authenticated;
grant select,insert(bill_ref,amount),update(payment_status) on public.whatsapp_sales to authenticated;
create policy owner_sales on public.whatsapp_sales for all to authenticated
using ((select arp_private.store_admin_verified()))
with check ((select arp_private.store_admin_verified()));
notify pgrst,'reload schema';
