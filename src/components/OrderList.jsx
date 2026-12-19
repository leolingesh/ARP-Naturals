import {usePreferences} from '../context/preferences';
import {useCallback,useEffect,useRef,useState} from 'react';
import {supabase} from '../lib/supabase';
import {receipt} from '../lib/orders';
import {ClipboardList, RefreshCw} from 'lucide-react';
import {Link} from 'react-router-dom';
import Fulfilment from './Fulfilment';
import ThermalReceipt from './ThermalReceipt';

const statuses = ['New','Confirmed','Packed','Shipped','Delivered'];

export default function OrderList({userId,admin=false}) {
  const [draft,setDraft]=useState('');
  const [reference,setReference]=useState('');
  const [status,setStatus]=useState('');
  const [validation,setValidation]=useState('');
  function search(event) {
    event.preventDefault();
    const id=draft.trim().replace(/^ARP-/i,'').toLowerCase();
    if (id && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) {
      setValidation('Paste the full order reference from the bill.');
      return;
    }
    setValidation('');
    setReference(id);
  }
  const filters=admin && <div className="management-filters">
    <form onSubmit={search}>
      <label>Order reference<input type="search" value={draft} placeholder="ARP-…" onChange={e=>{setDraft(e.target.value);setValidation('');if (!e.target.value) setReference('');}} /></label>
      <button type="submit">Find order</button>
    </form>
    <label>Filter by status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>Cancelled</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
    {(draft || reference || status) && <button onClick={()=>{setDraft('');setReference('');setStatus('');setValidation('');}}>Clear filters</button>}
    {validation && <p role="alert">{validation}</p>}
  </div>;
  return <OrderResults key={[userId,admin,reference,status].join('/')} userId={userId} admin={admin} reference={reference} status={status}>{filters}</OrderResults>;
}

function OrderResults({userId,admin,reference,status,children}) {
  const {t}=usePreferences();
  const [orders,setOrders]=useState(null);
  const [error,setError]=useState('');
  const [opened,setOpened]=useState(null);
  const [page,setPage]=useState(0);
  const requestNumber=useRef(0);
  const refresh=useCallback(async () => {
    const current=++requestNumber.current;
    let query=supabase.from('store_orders').select('*').order('created_at',{ascending:false}).order('id').range(page*25,page*25+24);
    if(!admin) query=query.eq('user_id',userId);
    if(admin && reference) query=query.eq('id',reference);
    if(admin && status) query=query.eq('status',status);
    const {data,error}=await query;
    if(current !== requestNumber.current) return;
    if(error) setError(error.message);
    else { setOrders(data); setError(''); }
  },[admin,userId,page,reference,status]);
  useEffect(()=>{
    void Promise.resolve().then(refresh);
    const timer=setInterval(refresh,30000);
    return ()=>clearInterval(timer);
  },[refresh]);
  function changePage(nextPage) {
    requestNumber.current++;
    setOrders(null);
    setOpened(null);
    setError('');
    setPage(nextPage);
  }
  async function changeStatus(order,status) {
    const {error}=await supabase.from('store_orders').update({status}).eq('id',order.id).eq('revision',order.revision).select('id').single();
    if(error) setError('Update failed. Refresh and try again.');
    else await refresh();
  }
  return <section className="store-panel"><div className={admin ? "management-toolbar" : "account-orders-head"}><h2>{admin?'Customer orders':t('My orders','என் ஆர்டர்கள்')}</h2>
    <button onClick={refresh}><RefreshCw size={15}/> {t('Refresh orders','புதுப்பிக்க')}</button></div>
    {children}
    {error && <p role="alert">{error}</p>}
    {!orders && !error && <p>Loading orders…</p>}
    {orders?.length===0 && !error && (reference || status ? <p role="status">No orders match these filters.</p> : page===0 ?
      <div className={admin ? "orders-empty" : "account-orders-empty"}><ClipboardList size={32} aria-hidden="true"/><h3>No orders yet</h3>{admin ? <p>New orders and their bills will appear here.</p> : <><p>Once you place an order, you can track it and view your bill here.</p><Link to="/shop">Browse products</Link></>}</div> :
      <p>No orders on this page.</p>)}
    {orders?.map(order=><article key={order.id} className="store-order">
      <strong>{admin && opened!==order.id ? '' : String(order.customer.name)+' · '}Subtotal ₹{order.subtotal}</strong>
      <small className="order-reference">ARP-{order.id}</small>
      <span>{new Date(order.created_at).toLocaleString('en-IN')} · {order.status}</span>
      <button onClick={()=>setOpened(opened===order.id?null:order.id)}>{opened===order.id?t('Close bill','மூடு'):t('View bill','ரசீதைப் பார்க்க')}</button>
      {order.revision!=null && <Fulfilment key={order.revision} order={order} admin={admin} reload={refresh}/>}
      {admin && order.status!=='Cancelled' && <label>Order status <select value={order.status} onChange={e=>changeStatus(order,e.target.value)}>{statuses.map(s=><option key={s} disabled={statuses.indexOf(s)<statuses.indexOf(order.status) ||
        (['Shipped','Delivered'].includes(s) && order.payment_status!=='Paid')}>{s}</option>)}</select>
        {order.payment_status!=='Paid' && <small>Verify payment before dispatch.</small>}</label>}
      {!admin && order.status==='Delivered' && <div>{order.items.map(item=>
        <Link className="store-action" key={item.id} to={'/product/'+item.id+'#reviews'}>{t('Review','மதிப்பிடு')} · {item.name}</Link>
      )}</div>}
      {opened===order.id && <ThermalReceipt order={receipt(order)} />}
    </article>)}
    {page>0 && <button onClick={()=>changePage(page-1)}>Previous</button>}
    {orders?.length===25 && <button onClick={()=>changePage(page+1)}>Next</button>}
  </section>;
}
