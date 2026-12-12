import {useEffect, useState} from 'react';
import {supabase} from '../lib/supabase';
import {useCatalog} from '../context/useCatalog';
import {useCart} from '../context/useCart';

import {merchant,online} from '../lib/upi';

function Payment({order, amount}) {
  const [qr,setQr]=useState('');
  const params=new URLSearchParams({pa:merchant,pn:"ARP Natural's",tn:'ARP-'+order.id,am:amount,cu:'INR'});
  const link='upi://pay?'+params.toString().replaceAll('+','%20');
  useEffect(()=>{
    let active=true;
    import('qrcode').then(q=>q.default.toDataURL(link,{width:240})).then(value=>{
      if(active) setQr(value);
    }).catch(()=>{if(active) setQr('failed');});
    return ()=>{active=false;};
  },[link]);
  return <details className="upi-box"><summary>Pay ₹{amount} by UPI</summary>
    <p>Verify the payee and amount in your UPI app. Pay only once.</p>
    {qr && qr!=='failed' && <img src={qr} width="240" alt="Scan to pay with a UPI app" />}
    <p>{merchant}</p><a className="btn btn-primary" href={link}>Open UPI app</a>
    <p>Use Google Pay, Paytm or another UPI app. The shop will confirm your payment after checking the bank credit.</p>
  </details>;
}

export default function Fulfilment({order,admin,reload}) {
  const {products,refresh}=useCatalog();
  const {addToCart,openCart}=useCart();
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const pending=order.payment_status==='Pending';
  const cancelled=order.status==='Cancelled';
  const quoted=order.delivery_charge!=null;
  const total=(Number(order.subtotal)+Number(order.delivery_charge || 0)).toFixed(2);
  const canCancel=admin ? !['Shipped','Delivered','Cancelled'].includes(order.status) && order.payment_status!=='Paid' :
    order.status==='New' && !quoted && pending;
  async function update(change) {
    setBusy(true);
    setMessage('');
    try {
      const result=admin ? await supabase.from('store_orders').update(change).eq('id',order.id).eq('revision',order.revision).select('id').single() :
        await supabase.rpc('cancel_my_order',{order_id:order.id});
      if(result.error) throw result.error;
      if(change.status==='Cancelled') await refresh();
      await reload();
    } catch(err) {
      setMessage(err.code==='PGRST116'?'Order changed. Refresh orders and review it again.':err.message);
    } finally {setBusy(false);}
  }
  function save(event) {
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(event.currentTarget));
    if (pending) fields.delivery_charge=fields.delivery_charge===''?null:Number(fields.delivery_charge);
    if (fields.payment_status==='Paid' && pending && fields.delivery_charge==null) {
      setMessage('Enter the courier charge first. Use 0 for free delivery.');return;
    }
    if(fields.payment_status && fields.payment_status!==order.payment_status &&
      !window.confirm(fields.payment_status==='Paid'?'Have you verified the full payment in the bank account?':'Have you already sent the refund? This only records it.')) return;
    void update(fields);
  }
  function reorder() {
    const missing=[];
    let added=0;
    for(const item of order.items) {
      const product=products.find(p=>p.id===item.id);
      const count=product ? addToCart(product,item.quantity).added : 0;
      added+=count;
      if(count<item.quantity) missing.push(item.name);
    }
    setMessage(missing.length?'Limited stock or bag limit: '+missing.join(', '):'');
    if(added) openCart();
  }
  return <div className="fulfilment">
    <p>{cancelled?'Cancelled':quoted?'Delivery ₹'+order.delivery_charge+' · Total ₹'+total:'Awaiting courier charge'} · {cancelled && pending?'No payment due':order.payment_status}</p>
    {!cancelled && (order.courier || order.tracking_id) && <p>Courier: {order.courier} · Tracking ID: {order.tracking_id}</p>}
    {!admin && online && quoted && pending && !cancelled && <Payment key={total} amount={total} order={order}/>}
    {admin && !cancelled && <details><summary>Delivery &amp; payment</summary>
      <form onSubmit={save}>
        <label>Courier charge (₹)<input type="number" name="delivery_charge" min="0" max="99999999" step="0.01" disabled={!pending} defaultValue={order.delivery_charge ?? ''}/></label>
        <label>Payment status<select name="payment_status" defaultValue={order.payment_status} disabled={order.payment_status==='Refunded'}>
          {pending && <option>Pending</option>}<option>Paid</option>{!pending && <option>Refunded</option>}
        </select></label>
        <label>Courier name<input maxLength={100} name="courier" defaultValue={order.courier}/></label>
        <label>Tracking ID<input maxLength={120} name="tracking_id" defaultValue={order.tracking_id}/></label>
        <button className="btn btn-primary" disabled={busy}>Save details</button>
      </form>
    </details>}
    {!admin && <button className="store-action" onClick={reorder}>Reorder at current prices</button>}
    {canCancel && <button className="store-action cancel-order" disabled={busy} onClick={()=>{
      if(window.confirm('Cancel this order and return its items to stock?')) void update({status:'Cancelled'});
    }}>Cancel order</button>}
    <p role="status">{message}</p>
  </div>;
}
