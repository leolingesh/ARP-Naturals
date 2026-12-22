import {useState} from 'react';
import {Download,UserRound,Phone,MapPin} from 'lucide-react';
import {usePreferences} from '../context/preferences';
import {request,stages} from '../lib/tracking';
import DeliveryForm from './DeliveryForm';
import '../pages/Bill.css';

export default function DeliveryPanel({row}){
 const {t}=usePreferences();
 const [person,setPerson]=useState(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState(false);
 async function open(missing=null){
  if(busy)return;
  if(missing && !window.confirm(row.ref+' · '+t('Save these details from the original WhatsApp bill? Check the address first.','வாட்ஸ்அப் பில்லில் உள்ள முகவரியைச் சரிபார்த்தீர்களா? விவரங்களைச் சேமிக்கவா?')))return;
  setBusy(true);setError(false);
  try{
   const data=await request('shop_delivery',{p_ref:row.ref,p_missing:missing});
   setPerson(data);
  }catch{setError(true);}
  finally{setBusy(false);}
 }
 async function download(){
  setBusy(true);setError(false);
  try{
   const {saveInvoice}=await import('../lib/invoice');
   const confirmed=row.delivery!=null;
   saveInvoice({orderRef:row.ref,pdfFilename:row.ref+'.pdf',guest:true,customer:person,
    orderDate:new Date(row.created).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata'}),
    items:row.items,subtotal:row.subtotal,status:stages[row.stage][0].split(' · ')[0],
    payment:({paid:'Paid',shipped:'Paid',delivered:'Paid',cancelled:'Cancelled',refunded:'Refunded'})[row.stage]||'Pending',
    fee:confirmed?'₹'+row.delivery:'To confirm',
    total:confirmed?'₹'+(Number(row.subtotal)+Number(row.delivery)).toFixed(2):'To confirm'});
  }catch{setError(true);}
  finally{setBusy(false);}
 }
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
    <button type="button" className="management-primary" disabled={busy} onClick={download}><Download size={18}/>{t('Download bill (PDF)','பில் பதிவிறக்கு (PDF)')}</button>
   </div>:person && <>
    <p>{t('No delivery details saved. Enter them from this bill’s WhatsApp message.','விவரங்கள் சேமிக்கப்படவில்லை. இந்த வாட்ஸ்அப் பில்லில் உள்ள விவரங்களைச் சேர்க்கவும்.')}</p>
    <DeliveryForm admin busy={busy} submitLabel={t('Save delivery details','விவரங்களைச் சேமி')} onReview={open}/>
   </>}
 </div>;
}
