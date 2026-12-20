import {label} from '../data/tamil';
import {useState} from 'react';
import {supabase} from '../lib/supabase';
import {useCatalog} from '../context/useCatalog';
import {useCart} from '../context/useCart';

import DeliveryEstimate from './DeliveryEstimate';
import {usePreferences} from '../context/preferences';

export default function Fulfilment({order,admin,reload}) {
  const {t}=usePreferences();
  const {products,refresh,ready}=useCatalog();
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
    <p>{cancelled?t('Cancelled','ரத்து செய்யப்பட்டது'):quoted?t('Delivery ₹','விநியோகம் ₹')+order.delivery_charge+t(' · Total ₹',' · மொத்தம் ₹')+total:t('Awaiting courier charge','விநியோகக் கட்டணத்திற்காகக் காத்திருக்கிறது')} · {cancelled && pending?t('No payment due','செலுத்த வேண்டியதில்லை'):t(order.payment_status,label(order.payment_status))}</p>
    {!cancelled && (order.courier || order.tracking_id) && <p>{t("Courier:","கூரியர்")} {order.courier} {t("· Tracking ID:","· கண்காணிப்பு எண்")} {order.tracking_id}</p>}
    {admin && !cancelled && <details><summary>{t("Delivery & payment","விநியோகமும் பணமும்")}</summary>
      {pending && <DeliveryEstimate items={order.items} admin/>}
      <form onSubmit={save}>
        <label>{t("Courier charge (₹)","விநியோகக் கட்டணம் (₹)")}<input type="number" name="delivery_charge" min="0" max="99999999" step="0.01" disabled={!pending} defaultValue={order.delivery_charge ?? ''}/></label>
        <label>{t("Payment status","பணநிலை")}<select name="payment_status" defaultValue={order.payment_status} disabled={order.payment_status==='Refunded'}>
          {pending && <option value="Pending">{t("Pending","நிலுவை")}</option>}<option value="Paid">{t("Paid","செலுத்தப்பட்டது")}</option>{!pending && <option value="Refunded">{t("Refunded","திருப்பிச் செலுத்தப்பட்டது")}</option>}
        </select></label>
        <label>{t("Courier name","கூரியர் பெயர்")}<input maxLength={100} name="courier" defaultValue={order.courier}/></label>
        <label>{t("Tracking ID","கண்காணிப்பு எண்")}<input maxLength={120} name="tracking_id" defaultValue={order.tracking_id}/></label>
        <button className="btn btn-primary" disabled={busy}>{t("Save details","விவரங்களைச் சேமி")}</button>
      </form>
    </details>}
    {!admin && <button className="store-action" disabled={!ready} onClick={reorder}>{t("Reorder at current prices","தற்போதைய விலையில் மீண்டும் வாங்கு")}</button>}
    {canCancel && <button className="store-action cancel-order" disabled={busy} onClick={()=>{
      if(window.confirm(t('Cancel this order and return its items to stock?','இந்த ஆர்டரை ரத்து செய்யவா?'))) void update({status:'Cancelled'});
    }}>{t("Cancel order","ஆர்டரை ரத்து செய்")}</button>}
    <p role="status">{message}</p>
  </div>;
}
