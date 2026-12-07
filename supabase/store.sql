begin;
create table public.store_products (
  id text primary key,
  name text not null check (trim(name) <> ''),
  price numeric(10,2) not null check(price > 0),
  stock integer not null default 0 check(stock >= 0),
  weight text not null,
  category text not null,
  description text not null default '',
  image text not null default ''
);
create table public.store_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users,
  request_id uuid not null,
  created_at timestamptz not null default now(),
  customer jsonb not null,
  items jsonb not null,
  subtotal numeric(12,2) not null,
  status text not null default 'New' check(status in ('New','Confirmed','Packed','Shipped','Delivered')),
  unique(user_id,request_id)
);
create index on public.store_orders(user_id,created_at desc);
alter table public.store_orders enable row level security;
alter table public.store_products enable row level security;
revoke all on public.store_orders, public.store_products from public, anon, authenticated;
grant select on public.store_products to anon, authenticated;
grant insert,update on public.store_products to authenticated;
grant select,update(status) on public.store_orders to authenticated;
create policy catalog_read on public.store_products for select using(true);
create policy product_add on public.store_products for insert to authenticated
with check(auth.jwt()->'app_metadata'->>'store_role'='admin');
create policy product_edit on public.store_products for update to authenticated
using(auth.jwt()->'app_metadata'->>'store_role'='admin');
create policy bill_read on public.store_orders for select to authenticated
using(user_id=auth.uid() or auth.jwt()->'app_metadata'->>'store_role'='admin');
create policy order_update on public.store_orders for update to authenticated
using(auth.jwt()->'app_metadata'->>'store_role'='admin');

create function public.place_store_order(request_key uuid, delivery jsonb, basket jsonb)
returns public.store_orders language plpgsql security definer set search_path='' as $$
declare
  buyer uuid := auth.uid();
  saved public.store_orders;
  product public.store_products;
  line jsonb;
  units integer;
  lines jsonb := '[]';
  amount numeric := 0;
begin
  if buyer is null or request_key is null then raise exception 'Please sign in again'; end if;
  perform pg_advisory_xact_lock(hashtextextended(buyer::text || request_key::text,0));
  select * into saved from public.store_orders where user_id=buyer and request_id=request_key;
  if found then return saved; end if;
  if jsonb_typeof(delivery) is distinct from 'object' or length(delivery::text)>5000
     or exists(select 1 from unnest(array['name','address','city','state']) k where coalesce(trim(delivery->>k),'')='')
     or coalesce(delivery->>'phone','') !~ '^[6-9][0-9]{9}$'
     or coalesce(delivery->>'pincode','') !~ '^[0-9]{6}$' then raise exception 'Check your delivery details'; end if;
  if jsonb_typeof(basket) is distinct from 'array' or jsonb_array_length(basket) not between 1 and 100
     then raise exception 'Check your bag'; end if;
  if (select count(distinct v->>'id') from jsonb_array_elements(basket) v) <> jsonb_array_length(basket)
     then raise exception 'Duplicate or invalid item'; end if;
  for line in select value from jsonb_array_elements(basket) order by value->>'id' loop
    units := (line->>'quantity')::integer;
    select * into product from public.store_products where id=line->>'id' for update;
    if not found or units is null or units not between 1 and 99 then raise exception 'Invalid item or quantity'; end if;
    if product.price is distinct from (line->>'price')::numeric then raise exception 'Price changed. Reload your bag and review the price.'; end if;
    if units>product.stock then raise exception 'Only % remaining for %',product.stock,product.name; end if;
    update public.store_products set stock=stock-units where id=product.id;
    amount := amount + product.price*units;
    lines := lines || jsonb_build_object('id',product.id,'name',product.name,'weight',product.weight,'quantity',units,'price',product.price);
  end loop;
  insert into public.store_orders(user_id,request_id,customer,items,subtotal)
    values(buyer,request_key,delivery,lines,amount) returning * into saved;
  return saved;
end $$;
revoke all on function public.place_store_order(uuid,jsonb,jsonb) from public,anon;
grant execute on function public.place_store_order(uuid,jsonb,jsonb) to authenticated;
insert into public.store_products(id,name,price,weight,category,description,image) values
('soap-1','ABC soap 100g','110','100g','Skin Glow & Brightening','Formulated with plant-derived extracts from fresh Apple, Beetroot, and Carrot to gently cleanse and revitalize dull skin.','/images/products/soap-fallback.svg'),
('soap-2','Aavaram poo soap 100g','90','100g','Herbal & Traditional','Formulated with wild Aavaram poo (Senna auriculata) petals, traditionally revered in South Indian herbal skincare for refreshing skin and reducing body odor.','/images/products/aavaram-poo-soap.jpg'),
('soap-3','Amla soap 100g','90','100g','Herbal & Traditional','Pure Indian Gooseberry (Amla) infusion provides abundant natural polyphenols and Vitamin C for gentle everyday bathing.','/images/products/amla-soap.jpg'),
('soap-4','Athimaduram soap 100g','120','100g','Skin Glow & Brightening','Athimaduram (Mulethi / Licorice root) is traditionally appreciated in herbal skincare for helping even out sun-exposed skin and comforting sensitive areas.','/images/products/athimaduram-soap.jpg'),
('soap-5','Antibiotic soap 100g','90','100g','Clarifying & Detox','Handcrafted using traditional herbal extracts including neem and turmeric notes to thoroughly cleanse sweat, grime, and daily impurities.','/images/products/soap-fallback.svg'),
('soap-6','Beetroot soap 100g','90','100g','Skin Glow & Brightening','Fresh beetroot juice provides natural betalain nutrients to cleanse gently and leave tired skin feeling refreshed and supple.','/images/products/beetroot-soap.jpg'),
('soap-7','Carrot soap 100g','90','100g','Skin Glow & Brightening','Formulated with fresh carrot juice rich in natural provitamin A beta-carotene to soften rough skin and cleanse gently.','/images/products/carrot-soap.jpg'),
('soap-8','Charcoal soap 100g','90','100g','Clarifying & Detox','Steam-activated bamboo charcoal draws out surface dirt, excess sebum, and environmental dust from congested pores.','/images/products/charcoal-soap-real.jpg'),
('soap-9','Fresh Goat milk with saffron 100g','150','100g','Nourishing & Milk Soaps','Wholesome fresh goat milk and genuine saffron strands blended into a creamy moisturizing bar for soft, pampered skin.','/images/products/goat-milk-saffron-soap.jpg'),
('soap-10','Fruit soap 100g','110','100g','Skin Glow & Brightening','A refreshing blend of natural seasonal fruit extracts containing mild fruit acids that gently clean away dull surface residue.','/images/products/fruit-soap.jpg'),
('soap-11','Goat milk soap 100g','120','100g','Nourishing & Milk Soaps','Pure farm goat milk supplies gentle natural lactic acid and rich butterfats to cushion skin without drying.','/images/products/soap-fallback.svg'),
('soap-12','Green gram soap 100g','90','100g','Herbal & Traditional','Finely ground Paasi Payiru (green gram) cleanses gently, traditionally used for generations in Tamil Nadu for smooth skin.','/images/products/green-gram-soap.jpg'),
('soap-13','Honey soap 100g','90','100g','Nourishing & Milk Soaps','Enriched with pure honey that acts as a natural humectant, holding moisture in the skin during everyday cleansing.','/images/products/soap-fallback.svg'),
('soap-14','Herbal soap 100g','110','100g','Herbal & Traditional','A synergistic blend of hand-selected native South Indian herbs designed to refresh body and senses during morning bath rituals.','/images/products/soap-fallback.svg'),
('soap-15','Hibiscus soap 100g','90','100g','Herbal & Traditional','Fresh red hibiscus flower petals provide mild botanical acids and antioxidants to support supple, conditioned skin.','/images/products/soap-fallback.svg'),
('soap-16','Kuppai Meni soap 100g','90','100g','Herbal & Traditional','Kuppai Meni (Acalypha indica) is celebrated in native Tamil tradition for soothing irritated skin and refreshing the complexion.','/images/products/kuppai-meni-soap.jpg'),
('soap-17','Lime soap 100g','90','100g','Clarifying & Detox','Fresh lime essence cleanses away grease and perspiration to leave you feeling crisp and revitalized throughout the day.','/images/products/lime-soap.jpg'),
('soap-18','Manjistha soap 100g','100','100g','Skin Glow & Brightening','Manjistha (Rubia cordifolia) is appreciated in traditional Ayurveda for brightening dull skin and promoting an even-looking complexion.','/images/products/soap-fallback.svg'),
('soap-19','Moringa soap 100g','90','100g','Herbal & Traditional','Moringa oleifera leaves provide natural plant nutrients and antioxidants to nourish and comfort skin exposed to daily dust.','/images/products/soap-fallback.svg'),
('soap-20','Mint soap 100g','90','100g','Clarifying & Detox','Fresh garden mint (Pudina) provides a mild cooling sensation on warm skin, soothing perspiration discomfort on hot days.','/images/products/mint-soap.jpg'),
('soap-21','Mysore dal soap 100g','90','100g','Herbal & Traditional','Finely milled red lentils (Mysore Paruppu) deliver gentle protein cleansing and mild exfoliation to smooth dead surface skin.','/images/products/soap-fallback.svg'),
('soap-22','Multhani metti soap 100g','100','100g','Clarifying & Detox','Natural sun-dried Fuller''s Earth (Multani Mitti) absorbs excess surface oil, clarifying congested pores and leaving skin feeling clean.','/images/products/multhani-metti-soap.jpg'),
('soap-23','Nalungu maavu soap 100g','100','100g','Herbal & Traditional','Handcrafted with authentic South Indian Nalungu Maavu herbal bath blend to keep skin fragrant, fresh, and radiant.','/images/products/soap-fallback.svg'),
('soap-24','Neem soap 100g','80','100g','Clarifying & Detox','Made with cold-pressed neem oil and fresh neem leaf extract for a deeply cleansing and refreshing everyday family bath.','/images/products/soap-fallback.svg'),
('soap-25','Orange peel powder soap 100g','100','100g','Skin Glow & Brightening','Sun-dried orange peel powder provides natural Vitamin C and gentle physical scrubbing to sweep away surface dullness.','/images/products/soap-fallback.svg'),
('soap-26','Papaya soap 100g','100','100g','Skin Glow & Brightening','Enriched with ripe papaya fruit pulp containing natural papain enzymes that gently soften rough skin areas.','/images/products/papaya-soap.jpg'),
('soap-27','Potato soap 100g','90','100g','Skin Glow & Brightening','Raw potato juice contains natural botanical enzymes traditionally used in home care to soothe and clarify dark marks and blemishes.','/images/products/soap-fallback.svg'),
('soap-28','Pomegranate soap 100g','100','100g','Skin Glow & Brightening','Fresh ruby pomegranate juice delivers natural polyphenols to condition skin and support comfortable elasticity.','/images/products/soap-fallback.svg'),
('soap-29','Rose petals soap 100g','90','100g','Nourishing & Milk Soaps','Crushed rose petals and floral extracts comfort delicate skin, leaving a light natural botanical aroma.','/images/products/rose-petals-soap.jpg'),
('soap-30','Red wine soap 100g','110','100g','Skin Glow & Brightening','Formulated with red grape extracts rich in resveratrol polyphenols, helping skin feel refreshed with a youthful glow.','/images/products/red-wine-soap.jpg'),
('soap-31','Rice water soap 100g','90','100g','Skin Glow & Brightening','Infused with traditional rice starch water, rich in inositol and amino acids to comfort skin and promote a smooth look.','/images/products/rice-water-soap.jpg'),
('soap-32','Red sandal wood powder soap 100g','130','100g','Herbal & Traditional','Pure Rakta Chandana (Red Sandalwood) powder calms and refreshes sun-exposed skin while gently nourishing.','/images/products/soap-fallback.svg'),
('soap-33','Shea butter soap 100g','130','100g','Nourishing & Milk Soaps','Formulated with unrefined shea butter to replenish moisture, protect against dry air, and restore skin softness.','/images/products/shea-butter-soap.jpg'),
('soap-34','Sandal wood powder soap 100g','110','100g','Herbal & Traditional','Authentic sandalwood powder releases a timeless calming woody aroma while soothing skin during warm weather.','/images/products/sandal-soap.jpg'),
('soap-35','Thulashi soap 100g','90','100g','Herbal & Traditional','Sacred Holy Basil (Thulasi) leaf extracts thoroughly cleanse sweat and daily impurities for a revitalized feel.','/images/products/soap-fallback.svg'),
('soap-36','Tomato soap 100g','90','100g','Clarifying & Detox','Fresh tomato pulp rich in lycopene and natural acidity works to gently cleanse oily shine and refresh congested skin.','/images/products/soap-fallback.svg'),
('soap-37','Urad dal soap 100g','100','100g','Herbal & Traditional','Milled black gram (Ulundhu) provides traditional plant protein lubrication, softening coarse skin surfaces.','/images/products/urad-dal-soap.jpg'),
('soap-38','Vettiver soap 100g','120','100g','Herbal & Traditional','Pure Vettiver (Khus root) provides a deeply grounding, earthy aroma while cooling body heat during warm weather.','/images/products/vettiver-soap.jpg'),
('soap-specialty','Three Layer Soap','160','120g','Nourishing & Milk Soaps','Our signature multi-tier handcrafted bar featured in our studio poster. Combines the creamy emollience of fresh goat milk with golden saffron, purifying manjistha root, and enzymic fresh papaya.','/images/products/three-layer-soap-real.jpg'),
('oil-250','Hair growth oil (250ml)','350','250ml','Herbal Hair Care','Handcrafted traditional herbal hair oil infused with native botanicals. Formulated to condition the scalp, nourish hair roots, and support healthy hair texture.','/images/products/hair-growth-oil-real.jpg'),
('oil-500','Hair growth oil (500ml)','700','500ml','Herbal Hair Care','The 500ml family bottle of our traditional herbal hair oil formulation. Deeply conditions roots and maintains soft, manageable hair.','/images/products/hair-growth-oil-500.jpg'),
('oil-1000','Hair growth oil (1000ml)','1400','1000ml','Herbal Hair Care','The full 1-Liter economy bottle for households and long-term hair wellness. Made with care and traditional herbal expertise by R. A. Aruna.','/images/products/hair-growth-oil-1000.jpg');
commit;
