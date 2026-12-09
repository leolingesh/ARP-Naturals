import {useCallback,useEffect,useRef,useState} from 'react';
import {supabase} from '../lib/supabase';
import {receipt} from '../lib/orders';
import {ClipboardList, RefreshCw} from 'lucide-react';
import {Link} from 'react-router-dom';
import ThermalReceipt from './ThermalReceipt';

const statuses = ['New','Confirmed','Packed','Shipped','Delivered'];

export default function OrderList({userId,admin=false}) {
  const [orders,setOrders]=useState(null);
  const [error,setError]=useState('');
  const [opened,setOpened]=useState(null);
  const [page,setPage]=useState(0);
  const requestNumber=useRef(0);
  const refresh=useCallback(async () => {
    const current=++requestNumber.current;
    let query=supabase.from('store_orders').select('*').order('created_at',{ascending:false}).order('id').range(page*25,page*25+24);
    if(!admin) query=query.eq('user_id',userId);
    const {data,error}=await query;
    if(current !== requestNumber.current) return;
    if(error) setError(error.message);
    else { setOrders(data); setError(''); }
  },[admin,userId,page]);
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
    const {error}=await supabase.from('store_orders').update({status}).eq('id',order.id).eq('status',order.status).select('id').single();
    if(error) setError('Update failed. Refresh and try again.');
    else await refresh();
  }
  return <section className="store-panel"><div className={admin ? "management-toolbar" : "account-orders-head"}><h2>{admin?'Customer orders':'My orders'}</h2>
    <button onClick={refresh}><RefreshCw size={15}/> Refresh orders</button></div>
    {error && <p role="alert">{error}</p>}
    {!orders && !error && <p>Loading orders…</p>}
    {orders?.length===0 && !error && (page===0 ?
      <div className={admin ? "orders-empty" : "account-orders-empty"}><ClipboardList size={32} aria-hidden="true"/><h3>No orders yet</h3>{admin ? <p>New orders and their bills will appear here.</p> : <><p>Once you place an order, you can track it and view your bill here.</p><Link to="/shop">Browse products</Link></>}</div> :
      <p>No orders on this page.</p>)}
    {orders?.map(order=><article key={order.id} className="store-order">
      <strong>{order.customer.name} · ₹{order.subtotal}</strong>
      <span>{new Date(order.created_at).toLocaleString('en-IN')} · {order.status}</span>
      <button onClick={()=>setOpened(opened===order.id?null:order.id)}>{opened===order.id?'Close bill':'View bill'}</button>
      {admin && <label>Order status <select value={order.status} onChange={e=>changeStatus(order,e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>}
      {opened===order.id && <ThermalReceipt order={receipt(order)} />}
    </article>)}
    {page>0 && <button onClick={()=>changePage(page-1)}>Previous</button>}
    {orders?.length===25 && <button onClick={()=>changePage(page+1)}>Next</button>}
  </section>;
}
