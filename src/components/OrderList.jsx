import {tamilProduct,label} from '../data/tamil';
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
  const {t}=usePreferences();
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
      <label>{t("Order reference","ஆர்டர் எண்")}<input type="search" value={draft} placeholder="ARP-…" onChange={e=>{setDraft(e.target.value);setValidation('');if (!e.target.value) setReference('');}} /></label>
      <button type="submit">{t("Find order","ஆர்டரைத் தேடு")}</button>
    </form>
    <label>{t("Filter by status","நிலைப்படி தேடு")}<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">{t("All statuses","அனைத்து நிலைகளும்")}</option><option value="Cancelled">{t("Cancelled","ரத்து செய்யப்பட்டது")}</option>{statuses.map(s=><option key={s} value={s}>{t(s,label(s))}</option>)}</select></label>
    {(draft || reference || status) && <button onClick={()=>{setDraft('');setReference('');setStatus('');setValidation('');}}>{t("Clear filters","வடிகட்டிகளை நீக்கு")}</button>}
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
  return <section className="store-panel"><div className={admin ? "management-toolbar" : "account-orders-head"}><h2>{admin?t('Customer orders','வாடிக்கையாளர் ஆர்டர்கள்'):t('My orders','என் ஆர்டர்கள்')}</h2>
    <button onClick={refresh}><RefreshCw size={15}/> {t('Refresh orders','புதுப்பிக்க')}</button></div>
    {children}
    {error && <p role="alert">{error}</p>}
    {!orders && !error && <p>{t("Loading orders…","ஆர்டர்கள் ஏற்றப்படுகின்றன…")}</p>}
    {orders?.length===0 && !error && (reference || status ? <p role="status">{t("No orders match these filters.","பொருத்தமான ஆர்டர்கள் இல்லை.")}</p> : page===0 ?
      <div className={admin ? "orders-empty" : "account-orders-empty"}><ClipboardList size={32} aria-hidden="true"/><h3>{t("No orders yet","ஆர்டர்கள் இல்லை")}</h3>{admin ? <p>{t("New orders and their bills will appear here.","புதிய ஆர்டர்களும் ரசீதுகளும் இங்கே தெரியும்.")}</p> : <><p>{t("Once you place an order, you can track it and view your bill here.","ஆர்டர் செய்ததும் இங்கே நிலையைப் பார்க்கவும் ரசீதைப் பதிவிறக்கவும் முடியும்.")}</p><Link to="/shop">{t("Browse products","பொருட்களைப் பார்")}</Link></>}</div> :
      <p>{t("No orders on this page.","இந்தப் பக்கத்தில் ஆர்டர்கள் இல்லை.")}</p>)}
    {orders?.map(order=><article key={order.id} className="store-order">
      <strong>{admin && opened!==order.id ? '' : String(order.customer.name)+' · '}{t("Subtotal ₹","பொருட்களின் மொத்தம் ₹")}{order.subtotal}</strong>
      <small className="order-reference">ARP-{order.id}</small>
      <span>{new Date(order.created_at).toLocaleString(t('en-IN','ta-IN'))} · {t(order.status,label(order.status))}</span>
      <button onClick={()=>setOpened(opened===order.id?null:order.id)}>{opened===order.id?t('Close bill','மூடு'):t('View bill','ரசீதைப் பார்க்க')}</button>
      {order.revision!=null && <Fulfilment key={order.revision} order={order} admin={admin} reload={refresh}/>}
      {admin && order.status!=='Cancelled' && <label>{t("Order status","ஆர்டர் நிலை")} <select value={order.status} onChange={e=>changeStatus(order,e.target.value)}>{statuses.map(s=><option key={s} value={s} disabled={statuses.indexOf(s)<statuses.indexOf(order.status) ||
        (['Shipped','Delivered'].includes(s) && order.payment_status!=='Paid')}>{t(s,label(s))}</option>)}</select>
        {order.payment_status!=='Paid' && <small>{t("Verify payment before dispatch.","அனுப்பும் முன் பணத்தைச் சரிபார்க்கவும்.")}</small>}</label>}
      {!admin && order.status==='Delivered' && <div>{order.items.map(item=>
        <Link className="store-action" key={item.id} to={'/product/'+item.id+'#reviews'}>{t('Review','மதிப்பிடு')} · {t(item.name,tamilProduct(item).name)}</Link>
      )}</div>}
      {opened===order.id && <ThermalReceipt order={receipt(order)} />}
    </article>)}
    {page>0 && <button onClick={()=>changePage(page-1)}>{t("Previous","முந்தையது")}</button>}
    {orders?.length===25 && <button onClick={()=>changePage(page+1)}>{t("Next","அடுத்தது")}</button>}
  </section>;
}
