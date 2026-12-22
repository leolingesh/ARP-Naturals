import {useEffect,useState} from 'react';
import {Download,UserRound,Phone,MapPin} from 'lucide-react';
import {usePreferences} from '../context/preferences';
import {request,stages} from '../lib/tracking';
import {useCatalog} from '../context/useCatalog';
import {tamilProduct} from '../data/tamil';
import {billImages} from '../lib/billImage';
import '../pages/Bill.css';

export default function DeliveryPanel({row}){
 const {t}=usePreferences();
 const [person,setPerson]=useState(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState(false);
 async function open(){
  if(busy)return;
  setBusy(true);setError(false);
  try{
   const data=await request('shop_delivery',{p_ref:row.ref,p_missing:null});
   setPerson(data);
  }catch{setError(true);}
  finally{setBusy(false);}
 }
 const {products}=useCatalog();
 const orderDate=person?.bill_date||new Date(row.created).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata'});
 async function download(original=false){
  setBusy(true);setError(false);
  try{
   const {saveInvoice}=await import('../lib/invoice');
   const confirmed=!original && row.delivery!=null;
   const customer=person.phone?person:{name:'Delivery details unavailable',phone:'',address:'',pincode:''};
   saveInvoice({orderRef:row.ref,pdfFilename:row.ref+'.pdf',guest:true,customer,
    orderDate,
    items:original?billItems:row.items,subtotal:row.subtotal,status:original?'Awaiting confirmation':stages[row.stage][0].split(' · ')[0],
    payment:original?undefined:({paid:'Paid',shipped:'Paid',delivered:'Paid',cancelled:'Cancelled',refunded:'Refunded'})[row.stage]||'Pending',
    fee:confirmed?'₹'+row.delivery:'To confirm',
    total:confirmed?'₹'+(Number(row.subtotal)+Number(row.delivery)).toFixed(2):'To confirm'});
  }catch{setError(true);}
  finally{setBusy(false);}
 }
 const billItems=person?.phone ? row.items.map(item=>{
   const line={...item,image:products.find(p=>p.id===item.id)?.image};
   return person.bill_tamil?tamilProduct(line):line;
 }).sort((a,b)=>(person.item_ids||[]).indexOf(a.id)-(person.item_ids||[]).indexOf(b.id)) : [];
 return <div className="delivery-panel">
  <button type="button" aria-expanded={!!person} disabled={busy} onClick={()=>{if(person){setPerson(null);setError(false);}else open();}}>
   <UserRound size={18}/>{person?t('Hide details','விவரங்களை மறை'):t('Customer & bill','வாடிக்கையாளர் மற்றும் பில்')}
  </button>
  {busy&&<span role="status">{t('Please wait…','காத்திருக்கவும்…')}</span>}
  {error&&<span role="alert">{t('Unable to complete. Check your connection and reopen the order.','இணைப்பைச் சரிபார்த்து ஆர்டரை மீண்டும் திறக்கவும்.')}</span>}
  {person?.phone?<div className="delivery-info">
    <strong>{person.name}</strong>
    <a href={'tel:+91'+person.phone}><Phone size={16}/> +91 {person.phone}</a>
    <div><MapPin size={16}/> {person.address} – {person.pincode}</div>
    <button type="button" className="management-primary" disabled={busy} onClick={()=>download(true)}><Download size={18}/>{t('Customer bill (PDF)','வாடிக்கையாளர் பில் (PDF)')}</button>
    {row.stage!=='new'&&<button type="button" disabled={busy} onClick={()=>download()}>{t('Updated bill (PDF)','புதுப்பித்த பில் (PDF)')}</button>}
    <Preview order={{bill:{orderRef:row.ref,orderDate},customer:person,items:billItems,subtotal:row.subtotal,tamil:person.bill_tamil}}/>
   </div>:person && <div className="delivery-info">
    <p>{t('This earlier order has no saved delivery details. Only the order summary is available.','இந்தப் பழைய ஆர்டரில் முகவரி சேமிக்கப்படவில்லை. ஆர்டர் சுருக்கம் மட்டும் கிடைக்கும்.')}</p>
    <button type="button" disabled={busy} onClick={()=>download()}><Download size={18}/>{t('Order summary (PDF)','ஆர்டர் சுருக்கம் (PDF)')}</button>
   </div>}
 </div>;
}

// Freeze the checkout snapshot while the queue polls for status changes.
function Preview({order}){
 const {t}=usePreferences();
 const [snapshot]=useState(order);
 const [pages,setPages]=useState(null);
 useEffect(()=>{
  let active=true;
  const urls=[];
  billImages(snapshot).then(files=>{
   if(!active)return;
   for(const file of files)urls.push({url:URL.createObjectURL(file),name:file.name});
   setPages(urls);
  }).catch(()=>{if(active)setPages([]);});
  return ()=>{active=false;urls.forEach(page=>URL.revokeObjectURL(page.url));};
 },[snapshot]);
 if(!pages)return <span role="status">{t('Loading bill…','பில் தயாராகிறது…')}</span>;
 if(!pages.length)return <span>{t('Preview unavailable. Download the PDF above.','முன்னோட்டம் கிடைக்கவில்லை. PDF பதிவிறக்கவும்.')}</span>;
 return pages.map(({url,name},i)=><div key={url} style={{width:'100%',maxWidth:420,minWidth:0}}>
  <img src={url} alt={name} style={{width:'100%',height:'auto',display:'block',marginBottom:8}}/>
  <a href={url} download={name}>{t('Download image','படத்தைப் பதிவிறக்கு')} (PNG){pages.length>1?' '+(i+1)+' / '+pages.length:''}</a>
 </div>);
}
