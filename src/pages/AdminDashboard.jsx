import ShopQueue from '../components/ShopQueue';
import {tamilProduct,label} from '../data/tamil';
import {usePreferences} from '../context/preferences';
import {Sales} from '../components/Sales';
import {useState} from 'react';
import {ClipboardCheck,BadgeCheck,Truck,PackageCheck,ChartNoAxesCombined,ShoppingBag,ClipboardList, Package, LogOut, Plus, Pencil} from 'lucide-react';
import './AdminDashboard.css';
import {useAuth} from '../context/useAuth';
import {useCatalog} from '../context/useCatalog';
import {supabase} from '../lib/supabase';
import OrderList from '../components/OrderList';
import {CATEGORIES} from '../data/products';

import {DEFAULT_FALLBACK_IMAGE} from '../config/images';

const needsPhoto=product=>!product.image || product.image===DEFAULT_FALLBACK_IMAGE;
const empty={name:'',weight:'',category:CATEGORIES[1],price:'',description:'',image:''};
function ProductEditor({product,onSaved}) {
  const {t}=usePreferences();
  const [fields,setFields]=useState(product || empty);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function photo(event) {
    const file=event.target.files?.[0];
    if(!file) return;
    if(!['image/webp','image/jpeg','image/png'].includes(file.type) || file.size>5242880) {
      setMessage(['Choose a JPG, PNG or WebP photo up to 5 MB.','5 எம்பிக்குள் JPG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.']);return;
    }
    setBusy(true);
    try {
      const bucket=supabase.storage.from('store-photos');
      const path=crypto.randomUUID()+'.'+file.type.split('/')[1];
      const {error}=await bucket.upload(path,file);
      if(error) throw error;
      setFields(previous=>({...previous,image:bucket.getPublicUrl(path).data.publicUrl}));
      setMessage(['Photo uploaded. Save the product to publish it.','படம் பதிவேறியது. வெளியிடப் பொருளைச் சேமிக்கவும்.']);
    } catch {setMessage(['Upload failed. Please retry.','பதிவேற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.']);}
    finally {setBusy(false);}
  }
  function field(key) {
    return {value:fields[key] ?? '',onChange:e=>setFields({...fields,[key]:e.target.value})};
  }
  async function save(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    const row=Object.fromEntries(Object.keys(empty).map(key=>[key,fields[key]]));
    try {
      const table=supabase.from('store_products');
      let query;
      if (product) {
        const changed = Object.entries(row).filter(([key,value]) => String(value) !== String(product[key]));
        if (!changed.length) { await onSaved(); return; }
        query = table.update(Object.fromEntries(changed)).eq('id',product.id);
        for (const [key] of changed) query = query.eq(key, product.storedValues?.[key] ?? product[key]);
      } else {
        query = table.insert({...row,id:crypto.randomUUID()});
      }
      const {error}=await query.select('id').single();
      if(error) throw Error(error.code==='PGRST116'?'This product changed. Close the editor and reopen it to review the latest values.':error.message);
      await onSaved();
    } catch(err) {setMessage([err.message,'சேமிக்க முடியவில்லை. பக்கத்தைப் புதுப்பித்து விவரங்களைச் சரிபார்க்கவும்.']);}
    finally {setBusy(false);}
  }
  return <form className="store-panel product-editor" onSubmit={save}><h3>{product?t('Edit product','பொருளைத் திருத்து'):t('Add product','பொருளைச் சேர்')}</h3>
    {['name','weight','price','image'].map(k=><label key={k}>{({name:t('Product name','பொருளின் பெயர்'),weight:t('Pack size','அளவு'),price:t('Unit price (₹)','விலை (₹)'),image:t('Product photo URL or site path','படத்தின் இணைய முகவரி')})[k]}
      <input {...field(k)} type={k==='price'?'number':'text'} min={k==='price'?0.01:0} step={k==='price'?0.01:1} required={k!=='image'}/></label>)}
    <label>{t('Category','வகை')}<select {...field('category')}>{CATEGORIES.slice(1).map(c=><option key={c} value={c}>{t(c,label(c))}</option>)}</select></label>
    <label>{t('Upload product photo (5 MB max)','படத்தைப் பதிவேற்று (அதிகபட்சம் 5 எம்பி)')}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={photo}/>
      {fields.image && <img alt={t('Product preview','பொருள் முன்னோட்டம்')} src={fields.image} width="90"/>}</label>
    <label>{t('Description','விளக்கம்')}<textarea {...field('description')}/></label>
    <button className="btn btn-primary" disabled={busy}>{t('Save product','சேமி')}</button><p role="status">{message && t(...message)}</p>
  </form>;
}
export default function AdminDashboard() {
  const {t}=usePreferences();
  const {user,signOut,keep,remember}=useAuth();
  const {products,refresh}=useCatalog();
  const [editing,setEditing]=useState(null);
  const [tab,setTab]=useState('queue');
  const statusTabs=[
    ['confirmed',ClipboardCheck,t('Confirmed','உறுதியானவை')],
    ['paid',BadgeCheck,t('Payment verified','பணம் பெற்றவை')],
    ['shipped',Truck,t('Shipped','அனுப்பியவை')],
    ['delivered',PackageCheck,t('Delivered','வழங்கியவை')]
  ];
  const selected=statusTabs.find(([stage])=>stage===tab);
  const [notice,setNotice]=useState('');
  const [search,setSearch]=useState('');
  const [productFilter,setProductFilter]=useState('all');
  const missing=products.filter(needsPhoto).length;
  const visibleProducts=products.filter(product=>{
    const matchesName=[product.name,tamilProduct(product).name].some(name=>name.toLowerCase().includes(search.trim().toLowerCase()));
    if (productFilter==='photos') return matchesName && needsPhoto(product);
    return matchesName;
  });
  return <div className="section-container admin-workspace">
    <header className="management-header">
      <svg className="admin-sprig" viewBox="0 0 330 180" aria-hidden="true">
        <defs><g id="arp-leaf"><path d="M0 0 Q-42 -44 0 -92 Q39 -40 0 0Z" fill="currentColor" fillOpacity=".09"/><path d="M0 0V-86M0 -30L-14 -53M0 -48L12 -64"/></g></defs>
        <g stroke="currentColor" fill="none" strokeWidth="1.1"><path d="M30 198 Q123 94 252 -9"/>
        {[ [66,159,-14],[83,143,101],[122,105,2],[147,84,97],[184,48,2],[210,26,86] ].map(([x,y,a])=><use key={x} href="#arp-leaf" transform={`translate(${x} ${y}) rotate(${a})`}/>)}</g>
      </svg><div><span className="admin-kicker">ARP NATURALS</span><h1>{t('Store management','கடை நிர்வாகம்')}</h1></div>
      <div className="admin-session">
        <label><input type="checkbox" checked={!!keep} onChange={e=>remember(e.target.checked)}/>{t('Keep me signed in on this private device','என் சொந்தச் சாதனத்தில் உள்நுழைந்தே இருக்கவும்')}</label>
        <button onClick={signOut}><LogOut size={16}/> {t('Sign out','வெளியேறு')}</button>
      </div>
    </header>
    <nav className="management-nav" aria-label={t('Store management','கடை நிர்வாகம்')}>
      <button aria-pressed={tab==='queue'} onClick={()=>setTab('queue')}><ShoppingBag size={18}/> {t('Orders','ஆர்டர்கள்')}</button>
      <button aria-pressed={tab==='orders'} onClick={()=>setTab('orders')}><ClipboardList size={18}/> {t('Past orders','பழைய ஆர்டர்கள்')}</button>
      <button aria-pressed={tab==='products'} onClick={()=>setTab('products')}><Package size={18}/> {t('Products','பொருட்கள்')}</button>
      <button aria-pressed={tab==='sales'} onClick={()=>setTab('sales')}><ChartNoAxesCombined size={18}/> {t('Sales','விற்பனை')}</button>
      {statusTabs.map(([stage,Icon,title])=>
        <button key={stage} aria-pressed={tab===stage} onClick={()=>setTab(stage)}>
          <Icon size={18}/><span>{title}</span>
        </button>
      )}
    </nav>
    {tab==='sales' && <p className="ledger-note">{t('Use Sales for manual entries only when a bill is missing from Orders.','ஆர்டர்களில் இல்லாத பில்களை மட்டும் விற்பனையில் நேரடியாகப் பதிவு செய்யுங்கள்.')}</p>}
    {(missing>0) && <div className="stock-alerts">
      {missing>0 && <button onClick={()=>{setTab('products');setSearch('');setProductFilter('photos');}}>{missing} {t('missing photos','படம் தேவை')}</button>}
    </div>}

    {tab==='queue'||selected?<ShopQueue key={tab} stage={tab} title={selected?.[2]}/>:tab==='sales'?<Sales/>:tab==='orders'?<OrderList admin userId={user.id}/>:
    <section className="store-panel"><div className="management-toolbar"><h2>{t('Products','பொருட்கள்')}</h2><button className="management-primary" onClick={()=>{setNotice('');setEditing({});}}><Plus size={16}/> {t('Add product','பொருளைச் சேர்')}</button></div>
    <p role="status">{notice && t(...notice)}</p>
    {editing && <><ProductEditor key={editing.id || 'new'} product={editing.id?editing:null} onSaved={async()=>{await refresh();setEditing(null);setNotice(['Product saved.','சேமிக்கப்பட்டது.']);}}/><button onClick={()=>{setEditing(null);refresh();}}>{t('Close editor','திருத்தத்தை மூடு')}</button></>}
    <div className="management-filters">
      <label>{t('Find product','பொருளைத் தேடு')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('Product name','பொருளின் பெயர்')} /></label>
      <label>{t('Filter products','வகைப்படுத்து')}<select value={productFilter} onChange={e=>setProductFilter(e.target.value)}>
        <option value="all">{t('All products','அனைத்தும்')}</option><option value="photos">{t('Missing photos','படம் இல்லை')}</option>
      </select></label>
    </div>
    <p role="status">{visibleProducts.length ? visibleProducts.length + t(' of ',' / ') + products.length + t(' products',' பொருட்கள்') : t('No products match these filters.','பொருட்கள் கிடைக்கவில்லை.')}</p>
    {visibleProducts.map(p=><article className="inventory-row" key={p.id}><strong>{t(p.name,tamilProduct(p).name)}{needsPhoto(p) && <small style={{display:'block'}}>{t('Photo needed','படம் தேவை')}</small>}</strong><span>₹{p.price}</span><button onClick={()=>{setEditing(p);setNotice('');window.scrollTo(0,0);}} aria-label={t('Edit '+p.name,'திருத்து '+tamilProduct(p).name)}><Pencil size={15}/> {t('Edit','திருத்து')}</button></article>)}</section>}
  </div>;
}
