begin;
create table public.product_reviews (
 product_id text references public.store_products(id) not null,
 buyer uuid references auth.users(id) on delete cascade not null default auth.uid(),
 rating smallint not null check (rating between 1 and 5),
 body text not null check (char_length(btrim(body)) between 1 and 500),
 created_at timestamptz not null default now(),
 primary key(product_id,buyer)
);
alter table public.product_reviews enable row level security;
revoke all on public.product_reviews from public,anon,authenticated;
grant insert(product_id,rating,body) on public.product_reviews to authenticated;
create policy delivered_only on public.product_reviews for insert to authenticated with check (
 buyer=auth.uid() and exists(select 1 from public.store_orders o where o.user_id=auth.uid() and o.status='Delivered' and o.items @> jsonb_build_array(jsonb_build_object('id',product_id)))
);
create function public.read_reviews(pid text, start_at integer default 0) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('count',count(*),'average',round(avg(rating),1),'mine',coalesce(bool_or(buyer=auth.uid()),false),
 'eligible',exists(select 1 from public.store_orders where user_id=auth.uid() and status='Delivered' and items @> jsonb_build_array(jsonb_build_object('id',pid))),
 'rows',(select coalesce(jsonb_agg(r),'[]') from (select rating,body,created_at from public.product_reviews where product_id=pid order by created_at desc,buyer limit 5 offset greatest(start_at,0)) r))
 from public.product_reviews where product_id=pid;
$$;
revoke all on function public.read_reviews(text,integer) from public;
grant execute on function public.read_reviews(text,integer) to anon,authenticated;
commit;
