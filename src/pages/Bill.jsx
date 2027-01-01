import {estimate} from '../lib/courier';
import '../components/OrderPayment.css';
import {retryText} from '../lib/tracking';
import DeliveryForm from '../components/DeliveryForm';
import {useMemo,useState,useRef,useEffect} from 'react';
import {saveBill,holdDelivery} from '../lib/guestOrders';
import {Link,Navigate,useNavigate} from 'react-router-dom';
import {useCart} from '../context/useCart';
import {usePreferences} from '../context/preferences';
import {tamilProduct} from '../data/tamil';
import WhatsAppOrder from '../components/WhatsAppOrder';
import './Bill.css';

export default function Bill(){
  const {cartItems,subtotal}=useCart();
  if(!cartItems.length) return <Navigate replace to="/cart"/>;
  const key=JSON.stringify(cartItems.map(({id,quantity,price,weight,name,lineId})=>[id,quantity,price,weight,name,lineId]));
  return <Preview key={key} products={cartItems} subtotal={subtotal}/>;
}

function Preview({products,subtotal}){
  const {t,tamil}=usePreferences();
  const navigate=useNavigate();
  const {placeOrder}=useCart();
  const [storageError,setStorageError]=useState(false);
  const [customer,setCustomer]=useState(null);
  const [editing,setEditing]=useState(true);
  const section=useRef(null);
  useEffect(()=>{
    section.current.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  },[editing]);
  const [bill]=useState(()=>({
    orderRef:'ARP-'+crypto.randomUUID().slice(0,8).toUpperCase(),
    orderDate:new Date().toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata'})
  }));
  function review(details){
    holdDelivery(bill.orderRef,details);
    setCustomer(details);
    setStorageError(!saveBill(bill,products));
    setEditing(false);
  }
  const [busy,setBusy]=useState(false);
  const [problem,setProblem]=useState('');
  async function confirmSent(){
    if(busy)return;
    setBusy(true);
    setProblem('');
    try{
    if(!saveBill(bill,products) || !await placeOrder(bill.orderRef,customer)){
      setStorageError(true);
      return;
    }
    navigate('/my-orders',{replace:true,state:{placed:bill.orderRef}});
    }catch(e){setProblem(retryText(t,e.message));}
    finally{setBusy(false);}
  }
  const courier=estimate(products);
  const items=useMemo(()=>tamil?products.map(tamilProduct):products,[tamil,products]);
  return <section ref={section} tabIndex={-1} className="guest-bill">
    <Link className="store-action" to="/cart">← {t('Edit bag','பையைத் திருத்து')}</Link>
    {editing ? <DeliveryForm customer={customer} onReview={review}/> : <>
    <button className="store-action" type="button" onClick={()=>setEditing(true)}>{t('Edit details','விவரங்களைத் திருத்து')}</button>
    <div className="bill-slot"/>
    <article className="bill-paper">
      <div className="bill-brand"><img src="/images/brand/emblem-small.webp" width="58" height="58" alt=""/><h1>ARP Naturals</h1></div>
      <strong>{t('Order bill','ஆர்டர் பில்')}</strong>
      <div className="bill-line"><span>{bill.orderRef}</span><span>{bill.orderDate}</span></div>
      <div className="bill-destination">
        <b>{customer.name}</b> · {customer.phone}<br/>
        {customer.address} – {customer.pincode}
      </div>
      <ol>{items.map(item=><li key={item.id}>
        <div className="bill-product">{item.image&&<img src={item.image} width="50" height="50" alt="" onError={e=>{e.currentTarget.hidden=true}}/>}<b>{item.name}</b></div>
        <div className="bill-line">
          <span>{item.weight} · ₹{Number(item.price).toFixed(2)} × {item.quantity}</span>
          <strong>₹{(Math.round(item.price*100)*item.quantity/100).toFixed(2)}</strong>
        </div>
      </li>)}</ol>
      <div className="bill-line"><span>{t('Total units','மொத்த எண்ணிக்கை')}</span><strong>{items.reduce((n,item)=>n+Number(item.quantity),0)}</strong></div>
      <div className="bill-line bill-sum"><b>{t('Subtotal' ,'பொருட்களின் விலை')}</b><b>₹{subtotal.toFixed(2)}</b></div>
      <div className="arp-estimate">{courier==null?t('Shop will quote delivery by packed weight and distance.','எடை மற்றும் தூரத்தின்படி கட்டணத்தை கடை தெரிவிக்கும்.'): <>{t('Estimated delivery','தோராயமான விநியோகக் கட்டணம்')} ₹{courier}<br/><strong>{t('Estimated total','தோராயமான மொத்தம்')} ₹{(Number(subtotal)+courier).toFixed(2)}</strong></>}</div>
      <p>{t('Final charge depends on packed weight and distance. Wait for shop confirmation.','எடை மற்றும் தூரத்தின்படி கடை இறுதிக் கட்டணத்தை உறுதி செய்யும்.')}</p>
    </article>
    <WhatsAppOrder key={String(tamil)} items={items} bill={bill} customer={customer} subtotal={subtotal}/>
    <div className="delivery-form">
      <strong>{t('Sent your bill on WhatsApp?','வாட்ஸ்அப்பில் பில்லை அனுப்பிவிட்டீர்களா?')}</strong>
      <small>{t('Confirm after sending to mark this order as placed and clear your bag.','அனுப்பிய பிறகு உறுதி செய்யுங்கள். ஆர்டர் பதிவாகி பை காலியாகும்.')}</small>
      {storageError && <small role="alert">{t('History unavailable. Download your bill before leaving.','பில்லைச் சேமிக்க முடியவில்லை. வெளியேறும் முன் பதிவிறக்கவும்.')}</small>}
      <small>{t('Confirming saves your name, phone and delivery address with this order for the shop to fulfil it and download your bill.','உறுதி செய்தால், கடை ஆர்டரை அனுப்பவும் பில்லைப் பதிவிறக்கவும் உங்கள் பெயர், தொலைபேசி எண், முகவரி ஆர்டருடன் சேமிக்கப்படும்.')}</small>
      {problem && <p role="alert">{problem}</p>}
      <button disabled={busy} className="btn btn-primary order-done" type="button" onClick={confirmSent}>{t('I sent my bill on WhatsApp','வாட்ஸ்அப்பில் பில்லை அனுப்பிவிட்டேன்')}</button>
      <Link className="store-action" to="/my-orders">{t('My Orders','என் ஆர்டர்கள்')} →</Link>
    </div>
    </>}
  </section>;
}
