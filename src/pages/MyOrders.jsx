import OrderPayment from '../components/OrderPayment';
import {stages,useProgress,retryText} from '../lib/tracking';
import {useCart} from '../context/useCart';
import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {CheckCircle2,ReceiptText} from 'lucide-react';
import {usePreferences} from '../context/preferences';
import DeliveryForm from '../components/DeliveryForm';
import './Bill.css';
import {guestOrders,updateBill,pendingDelivery} from '../lib/guestOrders';
import {tamilProduct} from '../data/tamil';
import './MyOrders.css';

const amount = cents => '₹'+(cents/100).toFixed(2);

export default function MyOrders(){
  const {t,tamil}=usePreferences();
  const {placeOrder}=useCart();
  const {state}=useLocation();
  const [rows,setRows]=useState(guestOrders);
  const [recent,setRecent]=useState(state?.placed);
  const [error,setError]=useState(false);
  useEffect(()=>{
    const refresh=()=>setRows(guestOrders());
    window.addEventListener('storage',refresh);
    window.addEventListener('pageshow',refresh);
    return ()=>{window.removeEventListener('storage',refresh);window.removeEventListener('pageshow',refresh)};
  },[]);
  const {progress,failed}=useProgress(rows);
  const [busy,setBusy]=useState(false);
  const [problem,setProblem]=useState('');
  const [editing,setEditing]=useState(null);
  async function change(ref,remove=false,customer=pendingDelivery(ref)){
    if(busy)return;
    if(!remove && !customer){setEditing(ref);return;}
    if(remove && !window.confirm(t('Remove this bill from this browser? This will not cancel the order.','இந்த உலாவியிலிருந்து பில்லை நீக்கவா? ஆர்டர் ரத்து ஆகாது.')))return;
    setBusy(true);
    setProblem('');
    try{
    const ok=remove ? updateBill(ref,true) : await placeOrder(ref,customer);
    setError(!ok);
    if(ok && !remove){setEditing(null);setRecent(ref);window.scrollTo(0,0);}
    setRows(guestOrders());
    }catch(e){setProblem(retryText(t,e.message));window.scrollTo(0,0);}
    finally{setBusy(false);}
  }
  return <section className="my-orders">
    <h1>{t('My Orders','என் ஆர்டர்கள்')}</h1>
    {(!progress[recent] || progress[recent].stage==='new') && rows?.some(r=>r.orderRef===recent && r.placed) && <div role="status" className="order-success">
      <CheckCircle2 size={30}/><div><h2>{t('Order placed','ஆர்டர் செய்யப்பட்டது')}</h2>
      <strong>{recent}</strong><p>{t('You marked the bill as sent. The shop will confirm delivery charges and payment on WhatsApp.','பில்லை அனுப்பியதாகக் குறித்துள்ளீர்கள். விநியோகக் கட்டணத்தையும் பணம் செலுத்தும் விவரங்களையும் கடை வாட்ஸ்அப்பில் உறுதி செய்யும்.')}</p></div>
    </div>}
    <p>{t('Only bills saved in this browser appear here. Clearing site data removes them.','இந்த உலாவியில் சேமித்த பில்கள் மட்டும் இங்கே தெரியும். தளத் தரவை அழித்தால் அவை நீங்கிவிடும்.')}</p>
    {(!rows||error) && <p role="alert">{t('Could not access saved bills. Check browser storage.','சேமித்த பில்களை அணுக முடியவில்லை. உலாவிச் சேமிப்பைச் சரிபார்க்கவும்.')}</p>}
    {problem && <p role="alert">{problem}</p>}
    {failed && <p role="alert">{t('Status may be outdated. Retrying automatically.','நிலை புதுப்பிக்கப்படவில்லை. மீண்டும் முயல்கிறோம்.')}</p>}
    {rows?.length===0 && <article><ReceiptText/><h2>{t('No orders yet','இன்னும் ஆர்டர்கள் இல்லை')}</h2></article>}
    {rows?.map(({orderRef,created,placed,items,token})=>{
      const info=progress[orderRef];
      const sum=items.reduce((n,i)=>n+Math.round(i.price*100)*i.quantity,0);
      return <article key={orderRef}>
      <header><strong>{orderRef}</strong><time>{new Date(created).toLocaleDateString(tamil?'ta-IN':'en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})}</time></header>
      <b>{placed?(!token?t('Previous bill · Check status on WhatsApp','பழைய பில் · வாட்ஸ்அப்பில் விசாரிக்கவும்'):info?t(...stages[info.stage]):t('Checking shop status…','நிலையைச் சரிபார்க்கிறோம்…')):t('Bill ready · Send on WhatsApp','பில் தயார் · வாட்ஸ்அப்பில் அனுப்பவும்')}</b>
      <ul>{items.map(item=>{
        const {name,weight}=tamil?tamilProduct(item):item;
        return <li key={item.id}><span>{name} · {weight} × {item.quantity}</span><span>{amount(Math.round(item.price*100)*item.quantity)}</span></li>;
      })}</ul>
      <footer><strong>{t('Subtotal before delivery','விநியோகக் கட்டணம் தவிர')}</strong><strong>{amount(items.reduce((n,i)=>n+Math.round(i.price*100)*i.quantity,0))}</strong></footer>
      {info?.delivery!=null && <footer><span>{t('Delivery','விநியோகம்')} ₹{info.delivery}</span><strong>{t('Total','மொத்தம்')} {amount(sum+Math.round(info.delivery*100))}</strong></footer>}
      {placed&&token&&info&&<OrderPayment {...{orderRef,token,info,created}}/>}
      {!placed && <small>{t('Confirming shares your name, phone and address with the shop for delivery and billing.','உறுதி செய்தால் உங்கள் பெயர், கைப்பேசி எண், முகவரி கடைக்கு அனுப்பப்படும்.')}</small>}
      {!placed && editing===orderRef && <DeliveryForm busy={busy} onReview={c=>change(orderRef,false,c)} submitLabel={t('Confirm sent bill','அனுப்பிய பில்லை உறுதி செய்')}/>}
      {!placed && editing!==orderRef && <button disabled={busy} className="btn btn-primary" onClick={()=>change(orderRef)}>{t('I sent this bill on WhatsApp','இந்த பில்லை வாட்ஸ்அப்பில் அனுப்பிவிட்டேன்')}</button>}
      <button disabled={busy} className="store-action" onClick={()=>change(orderRef,true)}>{t('Remove from this device','இந்தச் சாதனத்திலிருந்து நீக்கு')}</button>
    </article>})}
    <Link className="btn btn-primary" to="/shop">{t('Continue shopping','கடைக்குச் செல்லவும்')}</Link>
  </section>;
}
