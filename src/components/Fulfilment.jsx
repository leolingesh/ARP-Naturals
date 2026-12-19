import {label} from '../data/tamil';
import {useEffect, useState} from 'react';
import {supabase} from '../lib/supabase';
import {useCatalog} from '../context/useCatalog';
import {useCart} from '../context/useCart';

import {merchant,payee,paymentLink} from '../lib/upi';
import DeliveryEstimate from './DeliveryEstimate';
import {usePreferences} from '../context/preferences';

function Payment({order, amount}) {
  const [qr,setQr]=useState('');
  const [verified,setVerified]=useState(false);
  const {t}=usePreferences();
  const link=paymentLink(order.id,amount);
  useEffect(()=>{
    let active=true;
    if (!verified) return;
    import('qrcode').then(q=>q.default.toDataURL(link,{width:240})).then(value=>{
      if(active) setQr(value);
    }).catch(()=>{if(active) setQr('failed');});
    return ()=>{active=false;};
  },[link,verified]);
  return <details className="upi-box"><summary>{t('Pay by UPI','UPI மூலம் செலுத்தவும்')} · ₹{amount}</summary>
    <p><strong>{payee}</strong> · {merchant}</p>
    <p>{t('Check the payee and amount before approving. Pay only once.','பெயரையும் தொகையையும் சரிபார்த்து ஒருமுறை மட்டும் செலுத்தவும்.')}</p>
    <label className="payee-confirm"><input type="checkbox" checked={verified} onChange={e=>setVerified(e.target.checked)}/>
      {t('I confirmed the recipient and total with the shop and have not paid yet.','பெறுநரையும் தொகையையும் கடையுடன் சரிபார்த்தேன். இன்னும் பணம் செலுத்தவில்லை.')}</label>
    {verified && <>
    {qr && qr!=='failed' && <img src={qr} width="240" alt="Scan to pay with a UPI app" />}
    {qr==='failed' && <p role="alert">{t("Unable to load QR. Open your UPI app below.","QR கிடைக்கவில்லை. கீழே UPI செயலியைத் திறக்கவும்.")}</p>}
    <a className="btn btn-primary" href={link}>{t('Open UPI app','UPI செயலியைத் திறக்க')}</a>
    <p>{t("Use Google Pay, Paytm or another UPI app. The shop will confirm your payment after checking the bank credit.","கூகுள் பே, பேடிஎம் அல்லது வேறு UPI செயலியைப் பயன்படுத்துங்கள். வங்கியில் பணம் வந்ததும் கடை உறுதி செய்யும்.")}</p>
    </>}
  </details>;
}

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
    {!admin && quoted && pending && !cancelled && <Payment key={total} amount={total} order={order}/>}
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
