import DeliveryPanel from './DeliveryPanel';
import {Search,RefreshCw,PackageOpen,Inbox,Clock3,Truck,Wallet,MessageCircle,SearchX} from 'lucide-react';
import {useEffect,useState} from 'react';
import {request,stages} from '../lib/tracking';
import {usePreferences} from '../context/preferences';
import {tamilProduct} from '../data/tamil';
import '../pages/MyOrders.css';

const actions={
 confirmed:['Confirm order','ஆர்டரை உறுதி செய்'],
 paid:['Payment received','பணம் வந்தது'],
 shipped:['Mark shipped','அனுப்பியதாகக் குறி'],
 delivered:['Mark delivered','வழங்கியதாகக் குறி'],
 cancelled:['Cancel order','ரத்து செய்'],
 refunded:['Record completed refund','திருப்பிக் கொடுத்ததைப் பதிவு செய்']
};
const steps={new:['confirmed','cancelled'],confirmed:['paid','cancelled'],paid:['shipped','refunded'],shipped:['delivered','refunded'],delivered:['refunded']};

export default function ShopQueue(){
 const {t,tamil}=usePreferences();
 const [rows,setRows]=useState(null);
 const [draft,setDraft]=useState('');
 const [syncing,setSyncing]=useState(false);
 const [query,setQuery]=useState('');
 const [page,setPage]=useState(0);
 const [refresh,setRefresh]=useState(0);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  let active=true,loading=false;
  async function load(){
   if(loading||document.hidden)return;
   loading=true;setSyncing(true);
   try{
    const data=await request('shop_queue',{p_page:page,p_search:query});
    if(active){setRows(data);setFailed(false);}
   }catch{if(active)setFailed(true);}
   finally{loading=false;if(active)setSyncing(false);}
  }
  load();
  const timer=setInterval(load,20000);
  document.addEventListener('visibilitychange',load);
  return ()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',load);};
 },[page,query,refresh]);
 async function advance(e,row){
  e.preventDefault();
  const next=e.nativeEvent.submitter.value;
  const fee=next==='confirmed'?Number(e.currentTarget.elements.fee.value):null;
  const total=Number(row.subtotal)+(fee??Number(row.delivery));
  const prompt=next==='paid'?t('Check your bank first. Has payment arrived?','வங்கியில் பணம் வந்துள்ளதா?'):next==='refunded'?t('Already returned this money? This only records a refund.','பணம் திருப்பிக் கொடுத்துவிட்டீர்களா? இது பதிவு மட்டுமே.'):t(...actions[next]);
  if(!window.confirm(row.ref+' · ₹'+total.toFixed(2)+'\n'+prompt))return;
  setBusy(true);
  try{
   await request('shop_advance',{p_ref:row.ref,p_expected:row.stage,p_stage:next,p_delivery:fee});
   setNotice(stages[next].map(x=>row.ref+' · '+x));
  }catch{setNotice(['Update not verified. Check the latest status and Sales before retrying.','மாற்றத்தை உறுதிப்படுத்த முடியவில்லை. நிலை, விற்பனை இரண்டையும் சரிபார்க்கவும்.']);}
  finally{setBusy(false);setRefresh(v=>v+1);}
 }
 function move(n){setPage(n);setRows(null);setNotice('');}
 function search(value){
  setDraft(value);setQuery(value.trim());move(0);setRefresh(v=>v+1);
 }
 const cards=[
  [Inbox,t('Orders','ஆர்டர்கள்'),rows?.length],
  [Clock3,t('To confirm','உறுதி செய்ய'),rows?.filter(r=>r.stage==='new').length],
  [Wallet,t('Awaiting payment','பணம் வர வேண்டும்'),rows?.filter(r=>r.stage==='confirmed').length],
  [Truck,t('Ready to ship','அனுப்பத் தயார்'),rows?.filter(r=>r.stage==='paid').length]
 ];
 const empty=!!query || page>0;
 return <section className="my-orders shop-queue">
  <div className="queue-counts">
   {cards.map(([Icon,title,count])=><div key={title}><span><Icon size={21}/></span><div>{title}<strong>{failed?'—':count??'…'}</strong></div></div>)}
  </div>
  {(query||page||rows?.length===25)?<small>{t('Counts for this page only','இந்தப் பக்கத்திற்கான எண்ணிக்கை மட்டும்')}</small>:null}
  <div className="queue-panel">
   <div className="queue-tools">
    <h2><MessageCircle size={22}/>{t('WhatsApp orders','வாட்ஸ்அப் ஆர்டர்கள்')}</h2>
    <form onSubmit={e=>{e.preventDefault();search(draft);}}>
     <input name="ref" type="search" value={draft} onChange={e=>setDraft(e.target.value)} maxLength="12" aria-label={t('Bill number','பில் எண்')} placeholder={t('Enter bill number','பில் எண்ணை உள்ளிடவும்')}/>
     <button className="management-primary"><Search size={17}/>{t('Search','தேடு')}</button>
     <button type="button" disabled={syncing} aria-label={t('Refresh orders','புதுப்பி')} title={t('Refresh orders','புதுப்பி')} onClick={()=>setRefresh(v=>v+1)}><RefreshCw size={17}/></button>
    </form>
   </div>
   {query && <button type="button" onClick={()=>search('')}>{query} × {t('Clear search','தேடலை நீக்கு')}</button>}
   {failed?<p role="alert">{t('Unable to refresh. Check admin sign-in.','புதுப்பிக்க முடியவில்லை. நிர்வாக உள்நுழைவைச் சரிபார்க்கவும்.')}</p>:!rows?<p role="status">{t('Loading orders…','ஆர்டர்கள் வருகின்றன…')}</p>:!rows.length?<div className="queue-empty">
    <span>{empty?<SearchX size={32}/>:<PackageOpen size={34}/>}</span>
    <h3>{empty?t('No matching orders','பொருந்தும் ஆர்டர்கள் இல்லை'):t('No orders yet','இன்னும் ஆர்டர்கள் இல்லை')}</h3>
    <p>{empty?t('Check the bill number or return to all orders.','பில் எண்ணைச் சரிபார்க்கவும் அல்லது அனைத்து ஆர்டர்களுக்கும் திரும்பவும்.'):t('New orders appear here when customers mark their WhatsApp bill as sent.','வாட்ஸ்அப்பில் பில்லை அனுப்பியதாக வாடிக்கையாளர் குறித்ததும் ஆர்டர் இங்கே தெரியும்.')}</p>
   </div>:<p className="queue-tip">{t('Check the bill number and items against WhatsApp before confirming. Paid orders are added to Sales automatically.','வாட்ஸ்அப் பில் எண்ணையும் பொருட்களையும் சரிபார்த்து உறுதி செய்யுங்கள். பணம் வந்ததாகக் குறித்தால் விற்பனையில் தானாகச் சேரும்.')}</p>}
   {notice && <p role="status">{t(...notice)}</p>}
  {rows?.map(row=><article key={row.ref}>
   <header><strong>{row.ref}</strong><time>{new Date(row.created).toLocaleString(tamil?'ta-IN':'en-IN',{timeZone:'Asia/Kolkata'})}</time></header>
   <b className={"queue-status "+row.stage}>{t(...stages[row.stage])}</b>
   <DeliveryPanel row={row}/>
   <ul>{row.items.map(i=><li key={i.id}><span>{tamil?tamilProduct(i).name:i.name} · {i.weight} × {i.quantity}</span><span>₹{(i.quantity*i.price).toFixed(2)}</span></li>)}</ul>
   <footer><span>₹{row.subtotal}{row.delivery!=null?' + ₹'+row.delivery:''}</span><strong>₹{(Number(row.subtotal)+Number(row.delivery)).toFixed(2)}</strong></footer>
   <form onSubmit={e=>advance(e,row)} className="management-nav">
    {row.stage==='new' && <label>{t('Delivery fee ₹','விநியோகக் கட்டணம் ₹')} <input style={{width:'7rem'}} type="number" required name="fee" min="0" max="99999" step="0.01"/></label>}
    {steps[row.stage]?.map((s,i)=><button key={s} value={s} formNoValidate={s==='cancelled'} disabled={busy||failed} className={i===0&&s!=='refunded'?'management-primary':''}>{t(...actions[s])}</button>)}
   </form>
  </article>)}
  <div className="management-nav">
   {page>0 && <button onClick={()=>move(page-1)}>{t('Previous','முந்தைய')}</button>}
   {rows?.length===25 && <button onClick={()=>move(page+1)}>{t('Next','அடுத்து')}</button>}
  </div>
   <small className="queue-sync">{failed?t("Sync paused","புதுப்பிப்பு நிறுத்தப்பட்டது"):t("Refreshes every 20 seconds","20 விநாடிகளுக்கு ஒருமுறை புதுப்பிக்கப்படும்")}</small>
  </div>
 </section>;
}
