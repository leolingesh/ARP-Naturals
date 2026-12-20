import {billPayload} from '../lib/orderDraft';
import {useEffect,useState} from 'react';
import {Download,MessageCircle,Share2} from 'lucide-react';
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

function supports(files){
  try{return Boolean(files?.length && navigator.share && navigator.canShare?.(billPayload(files)))}
  catch{return false}
}

export default function WhatsAppOrder({items,bill,subtotal,customer}){
  const {t,tamil}=usePreferences();
  const [images,setImages]=useState(null);
  const [pdf,setPdf]=useState(null);
  const [failed,setFailed]=useState(false);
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
  async function share(files){
    try {await navigator.share(billPayload(files))}
    catch(error){if(error.name!=='AbortError')setFailed(true)}
  }
  const canShare=supports(images);
  const single=images?.length===1;
  return <div className="chat-order">
    {!images && <p role="status">{t('Preparing bill image…','பில் படம் தயாராகிறது…')}</p>}
    {images?.length===0 && <p role="alert">{t('Image unavailable. Download the PDF instead.','படம் கிடைக்கவில்லை. PDF பதிவிறக்கவும்.')}</p>}
    {canShare && <button className="btn btn-primary share-image" type="button" onClick={()=>share(images)}>
      <Share2 size={19}/>{t('Share bill as image','பில்லைப் படமாகப் பகிர்')}
    </button>}
    {images?.length>0 && <small>{canShare&&!failed
      ?t('Choose WhatsApp, then select the shop number below. Only the bill image will be shared.','வாட்ஸ்அப்பைத் தேர்ந்தெடுத்து கீழே உள்ள கடை எண்ணுக்குப் பில் படத்தை மட்டும் அனுப்புங்கள்.')
      :t('Download the PNG, open the shop chat and attach the image.','பில் படத்தைப் பதிவிறக்கி, கடையின் வாட்ஸ்அப் உரையாடலில் இணைத்து அனுப்புங்கள்.')}</small>}
    {images?.length>1 && <small>{t('Send all pages','எல்லாப் பக்கங்களையும் அனுப்புங்கள்')} · {images.length}</small>}
    {images?.map((file,i)=><button key={file.name} type="button" className={!canShare?'btn btn-primary share-image':'save-image'} onClick={()=>download(file)}>
      <Download size={17}/>{t('Download PNG','PNG பதிவிறக்கு')}{!single && ' '+(i+1)+' / '+images.length}
    </button>)}
    <a className="shop-chat" rel="noreferrer" href={'https://wa.me/'+ARP_WHATSAPP_NUMBER}>
      <MessageCircle size={18}/>{t('Open WhatsApp','வாட்ஸ்அப்பைத் திற')} · {DISPLAY_WHATSAPP_NUMBER}
    </a>
    {pdf && <div className="bill-tools">
      <button type="button" onClick={()=>download(pdf)}><Download size={16}/>{t('Download PDF','PDF பதிவிறக்கு')}</button>
      {supports([pdf]) && <button type="button" onClick={()=>share([pdf])}><Share2 size={16}/>{t('Share PDF','PDF பகிர்')}</button>}
    </div>}
    {pdf===false && <p role="status">{t('PDF unavailable.','PDF கிடைக்கவில்லை.')}</p>}
    {failed && <p role="alert">{t('Sharing failed. Download and attach the bill in WhatsApp.','பகிர முடியவில்லை. பில்லைப் பதிவிறக்கி வாட்ஸ்அப்பில் இணைக்கவும்.')}</p>}
  </div>;
}
