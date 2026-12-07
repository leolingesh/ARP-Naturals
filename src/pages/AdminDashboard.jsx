import {useState} from 'react';
import {useAuth} from '../context/useAuth';
import {useCatalog} from '../context/useCatalog';
import {supabase} from '../lib/supabase';
import OrderList from '../components/OrderList';
import {CATEGORIES} from '../data/products';

const empty={name:'',weight:'',category:CATEGORIES[1],price:'',stock:0,description:'',image:''};
function ProductEditor({product,onSaved}) {
  const [fields,setFields]=useState(product || empty);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  function field(key) {
    return {value:fields[key] ?? '',onChange:e=>setFields({...fields,[key]:e.target.value})};
  }
  async function save(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    const row=Object.fromEntries(Object.keys(empty).map(key=>[key,fields[key]]));
    try {
      const table=supabase.from('store_products');
      const query=product ? table.update(row).eq('id',product.id).eq('stock',product.stock) :
        table.insert({...row,id:crypto.randomUUID()});
      const {error}=await query.select('id').single();
      if(error) throw Error(error.code==='PGRST116'?'Stock changed. Reopen the product to review the current quantity.':error.message);
      await onSaved();
    } catch(err) {setMessage(err.message);}
    finally {setBusy(false);}
  }
  return <form className="store-panel" onSubmit={save}><h3>{product?'Edit product':'Add product'}</h3>
    {['name','weight','price','stock','image'].map(k=><label key={k}>{({name:'Product name',weight:'Pack size',price:'Unit price (₹)',stock:'Units in stock',image:'Product photo URL or site path'})[k]}
      <input {...field(k)} type={['price','stock'].includes(k)?'number':'text'} min={k==='price'?0.01:0} step={k==='price'?0.01:1} required={k!=='image'}/></label>)}
    <label>Category<select {...field('category')}>{CATEGORIES.slice(1).map(c=><option key={c}>{c}</option>)}</select></label>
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
  return <div className="section-container store-account"><h1>Store management</h1>
    <button onClick={signOut}>Sign out</button><nav aria-label="Management"><button onClick={()=>setTab('orders')}>Orders</button> <button onClick={()=>setTab('products')}>Products and stock</button></nav>
    {tab==='orders'?<OrderList admin userId={user.id}/>:
    <section className="store-panel"><h2>Products and stock</h2><button onClick={()=>{setNotice('');setEditing({});}}>Add product</button>
    <p role="status">{notice}</p>
    {editing && <><ProductEditor key={editing.id || 'new'} product={editing.id?editing:null} onSaved={async()=>{await refresh();setEditing(null);setNotice('Product saved.');}}/><button onClick={()=>{setEditing(null);refresh();}}>Close editor</button></>}
    {products.map(p=><article className="store-order" key={p.id}><strong>{p.name}</strong><span>₹{p.price} · {p.stock} units</span><button onClick={()=>{setEditing(p);setNotice('');window.scrollTo(0,0);}}>Edit</button></article>)}</section>}
  </div>;
}
