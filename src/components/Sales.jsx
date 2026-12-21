import {SalesLedger} from './SalesLedger';
import {usePreferences} from '../context/preferences';
import {useEffect,useState,useRef} from 'react';
import {supabase} from '../lib/supabase';

const dateIN=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'});
const money=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'});
function bucket(timestamp,period) {
  const date=dateIN.format(new Date(timestamp));
  if(period==='Monthly') return date.slice(0,7);
  if(period==='Daily') return date;
  const monday=new Date(date+'T00:00:00Z');
  monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
  return monday.toISOString().slice(0,10);
}
export function Sales() {
  const {t}=usePreferences();
  const [period,setPeriod]=useState('Daily');
  const [orders,setOrders]=useState(null);
  const [error,setError]=useState('');
  const [version,setVersion]=useState(0);
  useEffect(()=>{
    let active=true;
    async function load(){
      const rows=[];
      while(active) {
        const {data,error}=await supabase.from('store_orders')
          .select('id,created_at,subtotal,delivery_charge,payment_status,status')
          .order('created_at').order('id').range(rows.length,rows.length+499);
        if(!active) return;
        if(error) {setError(['Could not load sales. Please retry.','விற்பனை விவரங்களைப் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.']);return;}
        rows.push(...data);
        if(data.length<500) break;
      }
      let offset=0;
      while(active){
        const {data,error}=await supabase.from('whatsapp_sales')
          .select('bill_ref,amount,created_at,payment_status,tracked')
          .order('created_at').order('bill_ref').range(offset,offset+499);
        if(!active)return;
        if(error){setError(['WhatsApp sales unavailable. Please retry.','வாட்ஸ்அப் விற்பனை கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்.']);return}
        for(const sale of data)rows.push({...sale,subtotal:sale.amount,delivery_charge:0});
        if(data.length<500)break;
        offset+=data.length;
      }
      if(active)setOrders(rows.sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)));
    }
    void load();
    return ()=>{active=false;};
  },[version]);
  const groups=new Map();
  for(const o of orders || []) {
    if(o.payment_status==="Void")continue;
    const key=bucket(o.created_at,period);
    if(!groups.has(key)) groups.set(key,{date:key,count:0,paid:0,refunded:0,cancelled:0});
    const row=groups.get(key);
    row.count++;
    const paise=Math.round((Number(o.subtotal)+Number(o.delivery_charge))*100);
    if(o.status==='Cancelled') row.cancelled++;
    if(o.payment_status==='Paid'&&o.status!=='Cancelled') row.paid+=paise;
    if(o.payment_status==='Refunded') row.refunded+=paise;
  }
  const rows=[...groups.values()].reverse();
  const peak=rows.reduce((max,r)=>Math.max(max,r.paid),1);
  async function download(){
    try {
      const {default:write}=await import('write-excel-file/browser');
      const header=['Order period (IST)','Orders','Paid INR','Refunded INR','Cancelled'];
      await write([header.map(value=>({value,fontWeight:'bold'})),...rows.map(r=>[r.date,r.count,r.paid/100,r.refunded/100,r.cancelled])],
        {columns:header.map(()=>({width:22}))}).toFile('ARP-'+period+'.xlsx');
    } catch {setError(['Excel download failed. Please retry.','எக்செல் பதிவிறக்கம் தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.']);}
  }
  return <section className="store-panel">
    <div className="management-toolbar"><h2>{t('Sales reports','விற்பனை அறிக்கைகள்')}</h2>
      <button onClick={()=>{setError('');setOrders(null);setVersion(version+1);}}>{t('Refresh','புதுப்பி')}</button>
      <button disabled={!rows.length} onClick={download}>{t('Download Excel','எக்செல் பதிவிறக்கு')}</button></div>
    {orders&&<SalesLedger orders={orders} money={money} bucket={bucket} refresh={()=>{setOrders(null);setError('');setVersion(v=>v+1)}}/>}
    <label>{t('Group by','கால அளவு')}<select value={period} onChange={e=>setPeriod(e.target.value)}>{['Daily','Weekly','Monthly'].map(p=><option key={p} value={p}>{t(p,({Daily:'தினசரி',Weekly:'வாராந்திர',Monthly:'மாதாந்திர'})[p])}</option>)}</select></label>
    <p>{t('By website order date or WhatsApp entry date in India. Weeks start Monday. Paid totals include delivery and exclude refunded orders.','இந்திய நேரப்படி ஆர்டர் அல்லது வாட்ஸ்அப் பதிவு தேதி. வாரம் திங்கட்கிழமை தொடங்கும். விநியோகக் கட்டணம் சேர்க்கப்படும். திருப்பிய தொகைகள் சேராது.')}</p>
    {error && <p role="alert">{t(...error)}</p>}
    {!orders && !error && <p>{t('Loading sales…','விற்பனை விவரங்கள் வருகின்றன…')}</p>}
    {orders?.length===0 && <p>{t('No orders yet.','ஆர்டர்கள் இல்லை.')}</p>}
    {rows.map(row=><div className="sales-row" key={row.date}>
      <strong>{row.date} · {money.format(row.paid/100)} {t('paid','செலுத்தப்பட்டது')}</strong>
      <meter min="0" max={peak} value={row.paid} aria-label={'Paid sales '+row.date}/>
      <span>{row.count} {t('orders ·','ஆர்டர்கள் ·')} {money.format(row.refunded/100)} {t('refunded ·','திருப்பிய தொகை ·')} {row.cancelled} {t('cancelled','ரத்து')}</span>
    </div>)}
  </section>;
}

export function OrderAlert() {
  const {t}=usePreferences();
  const audio=useRef(null);
  const [on,setOn]=useState(false);
  const [notice,setNotice]=useState('');
  useEffect(()=>{
    if(!on) return;
    let active=true;
    let previous;
    let timer;
    async function check(){
      const {data,error}=await supabase.from('store_orders').select('id').order('created_at',{ascending:false}).order('id').limit(1);
      if(!active) return;
      if(error) setNotice('Order alert unavailable. Retrying…');
      else {
        const latest=data[0]?.id || '';
        if(previous!==undefined && latest && latest!==previous) {
          const ctx=audio.current;
          const tone=ctx.createOscillator();
          const gain=ctx.createGain();
          gain.gain.value=0.08;
          tone.connect(gain).connect(ctx.destination);
          tone.start();
          tone.stop(ctx.currentTime+.35);
          setNotice('New order received. Check Orders.');
        }
        previous=latest;
      }
      timer=setTimeout(check,30000);
    }
    void check();
    return ()=>{active=false;clearTimeout(timer);audio.current?.close();audio.current=null;};
  },[on]);
  async function toggle(){
    setNotice('');
    if(!on) {
      try {audio.current=new AudioContext();await audio.current.resume();}
      catch {setNotice('Enable sound in your browser to hear alerts.');return;}
    }
    setOn(!on);
  }
  return <><button aria-pressed={on} onClick={toggle}>{t('Order sound','ஆர்டர் ஒலி')} {on?t('on','இயங்குகிறது'):t('off','நிறுத்தப்பட்டது')}</button><span role="status">{notice}</span></>;
}
