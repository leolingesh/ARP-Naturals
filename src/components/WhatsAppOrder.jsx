import {copyBillImage} from '../lib/orderDraft';
import {useEffect,useState,useRef} from 'react';
import {Download,MessageCircle} from 'lucide-react';
import {usePreferences} from '../context/preferences';
import {ARP_WHATSAPP_NUMBER,DISPLAY_WHATSAPP_NUMBER} from '../config/whatsapp';
import {billImages} from '../lib/billImage';

function download(file){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);
  a.download=file.name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}

const shopChat='https://wa.me/'+ARP_WHATSAPP_NUMBER;

export default function WhatsAppOrder({items,bill,subtotal,customer}){
  const {t,tamil}=usePreferences();
  const [images,setImages]=useState(null);
  const [pdf,setPdf]=useState(null);
  const [status,setStatus]=useState('idle');
  const mounted=useRef(false);
  useEffect(()=>{
    mounted.current=true;
    return ()=>{mounted.current=false};
  },[]);
  // Build on the device before the user taps Share. Never include personal data in a URL.
  useEffect(()=>{
    let active=true;
    billImages({bill,customer,items,subtotal,tamil}).then(files=>{
      if(active)setImages(files);
    }).catch(()=>{if(active)setImages([])});
    import('../lib/invoice').then(({createInvoice})=>{
      if(!active)return;
      const doc=createInvoice({...bill,guest:true,customer,items,subtotal,status:'Awaiting confirmation',fee:'To confirm',total:'To confirm'});
      const file=new File([doc.output('blob')],bill.orderRef+'.pdf',{type:'application/pdf'});
      setPdf(file);
    }).catch(()=>{if(active)setPdf(false)});
    return ()=>{active=false};
  },[bill,items,subtotal,tamil,customer]);
  const canCopy=Boolean(window.ClipboardItem && navigator.clipboard?.write && status!=='failed');
  const single=images?.length===1;
  async function openWithImage(file){
    if(status==='copying')return;
    setStatus('copying');
    try{
      await copyBillImage(file,navigator.clipboard,window.ClipboardItem);
    }catch{
      if(mounted.current)setStatus('failed');
      return;
    }
    if(!mounted.current)return;
    setStatus('copied');
    window.location.assign(shopChat);
  }
  return <div className="chat-order">
    <strong>ARP Naturals · {DISPLAY_WHATSAPP_NUMBER}</strong>
    {!images && <p role="status">{t('Preparing bill image…','பில் படம் தயாராகிறது…')}</p>}
    {images?.length===0 && <p role="alert">{t('Image unavailable. Attach the PDF in the shop chat.','படம் கிடைக்கவில்லை. கடை உரையாடலில் PDF இணைக்கவும்.')}</p>}
    {status==='failed' && <p role="alert">{t('Your browser could not copy the image.','படத்தை நகலெடுக்க முடியவில்லை.')}</p>}
    {images?.length>0 && canCopy && <>
      <small>{t('No need to save the number. In WhatsApp, hold the message box, tap Paste, then Send.','எண்ணைச் சேமிக்கத் தேவையில்லை. வாட்ஸ்அப்பில் செய்திப் பெட்டியை அழுத்திப் பிடித்து ஒட்டு (Paste), பிறகு அனுப்பு (Send) என்பதைத் தட்டுங்கள்.')}</small>
      {!single && <small>{t('Return here for each page, or attach the complete PDF.','ஒவ்வொரு பக்கத்திற்கும் இங்கே திரும்பவும் அல்லது முழு PDF கோப்பை இணைக்கவும்.')}</small>}
      {images.map((file,i)=><button key={file.name} type="button" className="btn btn-primary share-image" disabled={status==='copying'} onClick={()=>openWithImage(file)}>
        <MessageCircle size={20}/>{t('Copy bill image & open WhatsApp','பில் படத்தை நகலெடுத்து வாட்ஸ்அப்பைத் திற')}{!single && ' '+(i+1)+' / '+images.length}
      </button>)}
      {status==='copied' && <small role="status">{t('Image copied. If the chat did not open, use the shop link below.','படம் நகலெடுக்கப்பட்டது. உரையாடல் திறக்கவில்லை என்றால் கீழே உள்ள இணைப்பைத் தட்டுங்கள்.')}</small>}
    </>}
    {images?.length>0 && <small>{canCopy
      ?t('No Paste option? Download the image and attach it in the shop chat.','ஒட்ட முடியவில்லையா? படத்தைப் பதிவிறக்கி கடை உரையாடலில் இணைக்கவும்.')
      :t('Download the image, open the shop chat below and attach it. No need to save the number.','படத்தைப் பதிவிறக்கி கீழே உள்ள கடை உரையாடலைத் திறந்து படத்தை இணைக்கவும். எண்ணைச் சேமிக்கத் தேவையில்லை.')}</small>}
    <div className="bill-tools">
      {images?.map((file,i)=><button key={file.name} type="button" className="save-image" onClick={()=>download(file)}>
        <Download size={17}/>{t('Download PNG','PNG பதிவிறக்கு')}{!single && ' '+(i+1)+' / '+images.length}
      </button>)}
      {pdf && <button type="button" onClick={()=>download(pdf)}><Download size={16}/>{t('Download PDF','PDF பதிவிறக்கு')}</button>}
    </div>
    <a className="shop-chat" rel="noreferrer" href={shopChat}>
      <MessageCircle size={18}/>{t('Open shop chat','கடை வாட்ஸ்அப்பைத் திற')}
    </a>
    {pdf===false && <p role="status">{t('PDF unavailable.','PDF கிடைக்கவில்லை.')}</p>}
  </div>;
}
