import {Sales,OrderAlert} from '../components/Sales';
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
  return <form className="store-panel product-editor" onSubmit={save}><h3>{product?'Edit product':'Add product'}</h3>
    {['name','weight','price','stock','image'].map(k=><label key={k}>{({name:'Product name',weight:'Pack size',price:'Unit price (₹)',stock:'Units in stock',image:'Product photo URL or site path'})[k]}
      <input {...field(k)} type={['price','stock'].includes(k)?'number':'text'} min={k==='price'?0.01:0} step={k==='price'?0.01:1} required={k!=='image'}/></label>)}
    <label>Category<select {...field('category')}>{CATEGORIES.slice(1).map(c=><option key={c}>{c}</option>)}</select></label>
    <label>Upload product photo (5 MB max)<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={photo}/>
      {fields.image && <img alt="Product preview" src={fields.image} width="90"/>}</label>
    <label>Description<textarea {...field('description')}/></label>
    <button className="btn btn-primary" disabled={busy}>Save product</button><p role="status">{message}</p>
  </form>;
}
export default function AdminDashboard() {
  const {user,signOut}=useAuth();
  const {products,refresh}=useCatalog();
  const [editing,setEditing]=useState(null);
  const [tab,setTab]=useState('orders');
  const [notice,setNotice]=useState('');
  const [search,setSearch]=useState('');
  const [stockFilter,setStockFilter]=useState('all');
  const low=products.filter(p=>p.stock>0 && p.stock<=5).length;
  const out=products.filter(p=>p.stock===0).length;
  const missing=products.filter(needsPhoto).length;
  const visibleProducts=products.filter(product=>{
    const matchesName=product.name.toLowerCase().includes(search.trim().toLowerCase());
    if (stockFilter==='photos') return matchesName && needsPhoto(product);
    if (stockFilter==='out') return matchesName && product.stock===0;
    if (stockFilter==='low') return matchesName && product.stock>0 && product.stock<=5;
    return matchesName;
  });
  return <div className="section-container admin-workspace">
    <header className="management-header">
      <div><h1>Store management</h1><p>{user.email}</p></div>
      <button onClick={signOut}><LogOut size={16}/> Sign out</button>
    </header>
    <nav className="management-nav" aria-label="Store management">
      <button aria-pressed={tab==='orders'} onClick={()=>setTab('orders')}><ClipboardList size={18}/> Orders</button>
      <button aria-pressed={tab==='products'} onClick={()=>setTab('products')}><Package size={18}/> Products and stock</button>
      <button aria-pressed={tab==='sales'} onClick={()=>setTab('sales')}>Sales</button>
      <OrderAlert/>
    </nav>
    {(low>0 || out>0 || missing>0) && <div className="stock-alerts">
      <button onClick={()=>{setTab('products');setSearch('');setStockFilter('low');}}>{low} low stock</button>
      {missing>0 && <button onClick={()=>{setTab('products');setSearch('');setStockFilter('photos');}}>{missing} missing photos</button>}
      <button onClick={()=>{setTab('products');setSearch('');setStockFilter('out');}}>{out} out of stock</button>
    </div>}

    {tab==='sales'?<Sales/>:tab==='orders'?<OrderList admin userId={user.id}/>:
    <section className="store-panel"><div className="management-toolbar"><h2>Products and stock</h2><button className="management-primary" onClick={()=>{setNotice('');setEditing({});}}><Plus size={16}/> Add product</button></div>
    <p role="status">{notice}</p>
    {editing && <><ProductEditor key={editing.id || 'new'} product={editing.id?editing:null} onSaved={async()=>{await refresh();setEditing(null);setNotice('Product saved.');}}/><button onClick={()=>{setEditing(null);refresh();}}>Close editor</button></>}
    <div className="management-filters">
      <label>Find product<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Product name" /></label>
      <label>Filter products<select value={stockFilter} onChange={e=>setStockFilter(e.target.value)}>
        <option value="all">All products</option><option value="photos">Missing photos</option><option value="low">Low stock (1–5 units)</option><option value="out">Out of stock</option>
      </select></label>
    </div>
    <p role="status">{visibleProducts.length ? visibleProducts.length + ' of ' + products.length + ' products' : 'No products match these filters.'}</p>
    {visibleProducts.map(p=><article className="inventory-row" key={p.id}><strong>{p.name}{needsPhoto(p) && <small style={{display:'block'}}>Photo needed</small>}</strong><span>₹{p.price}</span><span className="stock-count">{p.stock == null ? 'Stock untracked' : p.stock === 0 ? 'Out of stock' : p.stock + ' in stock'}</span><button onClick={()=>{setEditing(p);setNotice('');window.scrollTo(0,0);}} aria-label={'Edit '+p.name}><Pencil size={15}/> Edit</button></article>)}</section>}
  </div>;
}
