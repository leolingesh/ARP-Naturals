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
   loading=true;
   try{
    const data=await request('shop_queue',{p_page:page,p_search:query});
    if(active){setRows(data);setFailed(false);}
   }catch{if(active)setFailed(true);}
   finally{loading=false;}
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
   setNotice(row.ref+' · '+t(...stages[next]));
  }catch{setNotice(t('Update not verified. Check the latest status and Sales before retrying.','மாற்றத்தை உறுதிப்படுத்த முடியவில்லை. நிலை, விற்பனை இரண்டையும் சரிபார்க்கவும்.'));}
  finally{setBusy(false);setRefresh(v=>v+1);}
 }
 function move(n){setPage(n);setRows(null);setNotice('');}
 return <section className="my-orders" style={{maxWidth:'100%'}}>
  <h2>{t('WhatsApp orders','வாட்ஸ்அப் ஆர்டர்கள்')}</h2>
  <p>{t('Match the bill number and items with WhatsApp before confirming. Payment received updates Sales automatically.','வாட்ஸ்அப் பில் எண்ணையும் பொருட்களையும் சரிபார்த்து உறுதி செய்யுங்கள். பணம் வந்ததாகக் குறித்தால் விற்பனையில் தானாகச் சேரும்.')}</p>
  <form className="management-nav" onSubmit={e=>{e.preventDefault();setQuery(e.currentTarget.elements.ref.value.trim());move(0);setRefresh(v=>v+1);}}>
   <input name="ref" maxLength="12" aria-label={t('Bill number','பில் எண்')} placeholder="ARP-…" />
   <button>{t('Search / Refresh','தேடு / புதுப்பி')}</button>
  </form>
  {failed?<p role="alert">{t('Unable to refresh. Check admin sign-in.','புதுப்பிக்க முடியவில்லை. நிர்வாக உள்நுழைவைச் சரிபார்க்கவும்.')}</p>:!rows?'…':!rows.length && t('No matching orders','ஆர்டர்கள் இல்லை')}
  <p role="status">{notice}</p>
  {rows?.map(row=><article key={row.ref}>
   <header><strong>{row.ref}</strong><time>{new Date(row.created).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</time></header>
   <b>{t(...stages[row.stage])}</b>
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
 </section>;
}
