import {tamilProduct,label} from '../data/tamil';
import {usePreferences} from '../context/preferences';
import {Sales} from '../components/Sales';
import {useState} from 'react';
import {ClipboardList, Package, LogOut, Plus, Pencil} from 'lucide-react';
import './AdminDashboard.css';
import {useAuth} from '../context/useAuth';
import {useCatalog} from '../context/useCatalog';
import {supabase} from '../lib/supabase';
import OrderList from '../components/OrderList';
import {CATEGORIES} from '../data/products';

import {DEFAULT_FALLBACK_IMAGE} from '../config/images';

const needsPhoto=product=>!product.image || product.image===DEFAULT_FALLBACK_IMAGE;
const empty={name:'',weight:'',category:CATEGORIES[1],price:'',stock:0,description:'',image:''};
function ProductEditor({product,onSaved}) {
  const {t}=usePreferences();
  const [fields,setFields]=useState(product || empty);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function photo(event) {
    const file=event.target.files?.[0];
    if(!file) return;
    if(!['image/webp','image/jpeg','image/png'].includes(file.type) || file.size>5242880) {
      setMessage('Choose a JPG, PNG or WebP photo up to 5 MB.');return;
    }
    setBusy(true);
    try {
      const bucket=supabase.storage.from('store-photos');
      const path=crypto.randomUUID()+'.'+file.type.split('/')[1];
      const {error}=await bucket.upload(path,file);
      if(error) throw error;
      setFields(previous=>({...previous,image:bucket.getPublicUrl(path).data.publicUrl}));
      setMessage('Photo uploaded. Save the product to publish it.');
    } catch(err) {setMessage(err.message);}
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
    } catch(err) {setMessage(err.message);}
    finally {setBusy(false);}
  }
  return <form className="store-panel product-editor" onSubmit={save}><h3>{product?t('Edit product','பொருளைத் திருத்து'):t('Add product','பொருளைச் சேர்')}</h3>
    {['name','weight','price','stock','image'].map(k=><label key={k}>{({name:t('Product name','பொருளின் பெயர்'),weight:t('Pack size','அளவு'),price:t('Unit price (₹)','விலை (₹)'),stock:t('Units in stock','இருப்பு எண்ணிக்கை'),image:t('Product photo URL or site path','படத்தின் இணைய முகவரி')})[k]}
      <input {...field(k)} type={['price','stock'].includes(k)?'number':'text'} min={k==='price'?0.01:0} step={k==='price'?0.01:1} required={k!=='image'}/></label>)}
    <label>{t('Category','வகை')}<select {...field('category')}>{CATEGORIES.slice(1).map(c=><option key={c} value={c}>{t(c,label(c))}</option>)}</select></label>
    <label>{t('Upload product photo (5 MB max)','படத்தைப் பதிவேற்று (அதிகபட்சம் 5 எம்பி)')}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={photo}/>
      {fields.image && <img alt="Product preview" src={fields.image} width="90"/>}</label>
    <label>{t('Description','விளக்கம்')}<textarea {...field('description')}/></label>
    <button className="btn btn-primary" disabled={busy}>{t('Save product','சேமி')}</button><p role="status">{message}</p>
  </form>;
}
export default function AdminDashboard() {
  const {t}=usePreferences();
  const {user,signOut}=useAuth();
  const {products,refresh}=useCatalog();
  const [editing,setEditing]=useState(null);
  const [tab,setTab]=useState('products');
  const [notice,setNotice]=useState('');
  const [search,setSearch]=useState('');
  const [stockFilter,setStockFilter]=useState('all');
  const low=products.filter(p=>p.stock>0 && p.stock<=5).length;
  const out=products.filter(p=>p.stock===0).length;
  const missing=products.filter(needsPhoto).length;
  const visibleProducts=products.filter(product=>{
    const matchesName=[product.name,tamilProduct(product).name].some(name=>name.toLowerCase().includes(search.trim().toLowerCase()));
    if (stockFilter==='photos') return matchesName && needsPhoto(product);
    if (stockFilter==='out') return matchesName && product.stock===0;
    if (stockFilter==='low') return matchesName && product.stock>0 && product.stock<=5;
    return matchesName;
  });
  return <div className="section-container admin-workspace">
    <header className="management-header">
      <div><h1>{t('Store management','கடை நிர்வாகம்')}</h1></div>
      <button onClick={signOut}><LogOut size={16}/> {t('Sign out · வெளியேறு','வெளியேறு')}</button>
    </header>
    <nav className="management-nav" aria-label="Store management">
      <button aria-pressed={tab==='orders'} onClick={()=>setTab('orders')}><ClipboardList size={18}/> {t('Past orders','பழைய ஆர்டர்கள்')}</button>
      <button aria-pressed={tab==='products'} onClick={()=>setTab('products')}><Package size={18}/> {t('Products and stock','பொருட்கள் மற்றும் இருப்பு')}</button>
      <button aria-pressed={tab==='sales'} onClick={()=>setTab('sales')}>{t('Sales','விற்பனை')}</button>
    </nav>
    <p>{t('Confirm new orders and payments in WhatsApp. Update stock here after each sale. Reports only include past website orders.','புதிய ஆர்டர்களையும் பணம் வந்ததையும் வாட்ஸ்அப்பில் உறுதி செய்யுங்கள். ஒவ்வொரு விற்பனைக்குப் பிறகும் இங்கே இருப்பை மாற்றுங்கள். அறிக்கையில் பழைய இணையதள ஆர்டர்கள் மட்டுமே இருக்கும்.')}</p>
    {(low>0 || out>0 || missing>0) && <div className="stock-alerts">
      <button onClick={()=>{setTab('products');setSearch('');setStockFilter('low');}}>{low} {t('low stock','இருப்பு குறைவு')}</button>
      {missing>0 && <button onClick={()=>{setTab('products');setSearch('');setStockFilter('photos');}}>{missing} {t('missing photos','படம் தேவை')}</button>}
      <button onClick={()=>{setTab('products');setSearch('');setStockFilter('out');}}>{out} {t('out of stock','இருப்பு இல்லை')}</button>
    </div>}

    {tab==='sales'?<Sales/>:tab==='orders'?<OrderList admin userId={user.id}/>:
    <section className="store-panel"><div className="management-toolbar"><h2>{t('Products and stock','பொருட்கள் மற்றும் இருப்பு')}</h2><button className="management-primary" onClick={()=>{setNotice('');setEditing({});}}><Plus size={16}/> {t('Add product','பொருளைச் சேர்')}</button></div>
    <p role="status">{notice}</p>
    {editing && <><ProductEditor key={editing.id || 'new'} product={editing.id?editing:null} onSaved={async()=>{await refresh();setEditing(null);setNotice(t('Product saved.','சேமிக்கப்பட்டது.'));}}/><button onClick={()=>{setEditing(null);refresh();}}>{t('Close editor','திருத்தத்தை மூடு')}</button></>}
    <div className="management-filters">
      <label>{t('Find product','பொருளைத் தேடு')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('Product name','பொருளின் பெயர்')} /></label>
      <label>{t('Filter products','வகைப்படுத்து')}<select value={stockFilter} onChange={e=>setStockFilter(e.target.value)}>
        <option value="all">{t('All products','அனைத்தும்')}</option><option value="photos">{t('Missing photos','படம் இல்லை')}</option><option value="low">{t('Low stock (1–5 units)','குறைந்த இருப்பு (1–5)')}</option><option value="out">{t('Out of stock','இருப்பு இல்லை')}</option>
      </select></label>
    </div>
    <p role="status">{visibleProducts.length ? visibleProducts.length + t(' of ',' / ') + products.length + t(' products',' பொருட்கள்') : t('No products match these filters.','பொருட்கள் கிடைக்கவில்லை.')}</p>
    {visibleProducts.map(p=><article className="inventory-row" key={p.id}><strong>{t(p.name,tamilProduct(p).name)}{needsPhoto(p) && <small style={{display:'block'}}>{t('Photo needed','படம் தேவை')}</small>}</strong><span>₹{p.price}</span><span className="stock-count">{p.stock == null ? t('Stock untracked','இருப்பு கண்காணிக்கப்படவில்லை') : p.stock === 0 ? t('Out of stock','இருப்பு இல்லை') : p.stock + t(' in stock',' இருப்பில்')}</span><button onClick={()=>{setEditing(p);setNotice('');window.scrollTo(0,0);}} aria-label={'Edit '+p.name}><Pencil size={15}/> {t('Edit','திருத்து')}</button></article>)}</section>}
  </div>;
}
