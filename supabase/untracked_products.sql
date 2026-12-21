-- WhatsApp catalogue: null means quantities are not tracked.
alter table public.store_products alter column stock drop not null, alter column stock drop default;
update public.store_products set stock=null where stock is not null;
notify pgrst, 'reload schema';
