import {useEffect,useState} from 'react';
import {Download,MessageCircle,Share2} from 'lucide-react';
import {usePreferences} from '../context/preferences';
import {buildWhatsAppUrl,DISPLAY_WHATSAPP_NUMBER} from '../config/whatsapp';
import {orderDraft} from '../lib/orderDraft';

export default function WhatsAppOrder({items,bill,subtotal,customer}){
  const {t,tamil}=usePreferences();
  const [copied,setCopied]=useState('');
  const [pdf,setPdf]=useState(null);
  const [failed,setFailed]=useState(false);
  const draft=orderDraft(items,tamil,bill.orderRef,customer);
  const url=buildWhatsAppUrl(draft);
  const long=url.length>1900;
  // Prepare the file before the tap so mobile browsers retain user activation.
  useEffect(()=>{
    let active=true;
    import('../lib/invoice').then(({createInvoice})=>{
      if(!active)return;
      const doc=createInvoice({...bill,guest:true,customer,items,subtotal,status:'Awaiting confirmation',fee:'To confirm',total:'To confirm'});
      const file=new File([doc.output('blob')],bill.orderRef+'.pdf',{type:'application/pdf'});
      setPdf({file,draft});
    }).catch(()=>{if(active)setPdf({error:true,draft})});
    return ()=>{active=false};
  },[bill,items,subtotal,draft,customer]);
  const file=pdf?.draft===draft && pdf.file;
  const canShare=file && navigator.share && navigator.canShare?.({files:[file]});
  async function share(){
    try {
      await navigator.share({files:[file],title:bill.orderRef});
    } catch(error){
      if(error.name!=='AbortError') setFailed(true);
    }
  }
  function download(){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(file);
    a.download=file.name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  async function copy(){
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(draft);
    } catch {
      setCopied('manual');
    }
  }
  return <div className="chat-order">
    {long && <p>{t('Copy the bill and paste it into the shop chat, or attach the PDF.','பில்லை நகலெடுத்து கடையின் உரையாடலில் ஒட்டுங்கள் அல்லது PDF இணைக்கவும்.')}</p>}
    {long && <button type="button" onClick={copy} aria-live="polite">
      {copied===draft?t('Bill copied','நகலெடுக்கப்பட்டது'):t('Copy bill','பில்லை நகலெடு')}
    </button>}
    {copied==='manual' && <textarea readOnly aria-label={t('Select and copy','தேர்ந்தெடுத்து நகலெடு')} onFocus={e=>e.target.select()} value={draft}/>}
    <a className="btn btn-primary" rel="noreferrer" href={buildWhatsAppUrl()} onClick={event=>{
      if(!long){
        event.preventDefault();
        window.location.assign(url);
      }
    }}>
      <MessageCircle size={19}/>{long?t('Open WhatsApp','வாட்ஸ்அப்பைத் திற'):t('Send bill on WhatsApp','வாட்ஸ்அப்பில் பில் அனுப்பு')}
    </a>
    <small>{DISPLAY_WHATSAPP_NUMBER} · {t('Tap Send in WhatsApp. Confirm the total and payee before paying.','வாட்ஸ்அப்பில் அனுப்புங்கள். பணம் செலுத்தும் முன் தொகையையும் பெறுநரையும் உறுதி செய்யுங்கள்.')}</small>
    {file && <div className="bill-tools">
      <button type="button" onClick={download}><Download size={16}/>{t('Download PDF','PDF பதிவிறக்கு')}</button>
      {canShare && <button type="button" onClick={share}><Share2 size={16}/>{t('Share PDF','PDF பகிர்')}</button>}
    </div>}
    {file && <small>{canShare && !failed?t('To share the PDF, choose WhatsApp and the shop contact.','PDF பகிர வாட்ஸ்அப்பையும் கடை எண்ணையும் தேர்வு செய்யுங்கள்.'):t('To send the PDF, download it and attach it in WhatsApp.','PDF பதிவிறக்கி வாட்ஸ்அப்பில் இணைத்து அனுப்புங்கள்.')}</small>}
    {pdf?.error && <p role="status">{t('PDF unavailable. Use the text bill above.','PDF கிடைக்கவில்லை. மேலே உள்ள பில்லைச் செய்தியாக அனுப்புங்கள்.')}</p>}
  </div>;
}
