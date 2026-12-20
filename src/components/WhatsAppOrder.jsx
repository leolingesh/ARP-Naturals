import {useState} from 'react';
import {MessageCircle} from 'lucide-react';
import {usePreferences} from '../context/preferences';
import {tamilProduct} from '../data/tamil';
import {buildWhatsAppUrl,DISPLAY_WHATSAPP_NUMBER} from '../config/whatsapp';
import {orderDraft} from '../lib/orderDraft';

export default function WhatsAppOrder({items,drawer=false}){
  const {t,tamil}=usePreferences();
  const [copied,setCopied]=useState('');
  const draft=orderDraft(tamil?items.map(tamilProduct):items,tamil);
  const url=buildWhatsAppUrl(draft);
  const long=url.length>1900;
  async function copy(){
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(draft);
    } catch {
      setCopied('manual');
    }
  }
  return <div className="chat-order">
    {long && <p>{t('Copy your list, then paste it into the shop chat.','பட்டியலை நகலெடுத்து கடையின் வாட்ஸ்அப் உரையாடலில் ஒட்டுங்கள்.')}</p>}
    {(!drawer || long) && <button type="button" onClick={copy} aria-live="polite">
      {copied===draft?t('List copied','நகலெடுக்கப்பட்டது'):t('Copy order list','பட்டியலை நகலெடு')}
    </button>}
    {copied==='manual' && <textarea readOnly aria-label={t('Select and copy','தேர்ந்தெடுத்து நகலெடு')} onFocus={e=>e.target.select()} value={draft}/>}
    <a className={'btn btn-primary '+(drawer?'drawer-btn':'checkout-btn')} rel="noreferrer" href={long?buildWhatsAppUrl():url}>
      <MessageCircle size={19}/>{long?t('Open WhatsApp','வாட்ஸ்அப்பைத் திற'):t('Order on WhatsApp','வாட்ஸ்அப்பில் ஆர்டர் செய்க')}
    </a>
    {!drawer && <small>{DISPLAY_WHATSAPP_NUMBER} · {t('Tap Send in WhatsApp. Pay only after the shop confirms the total and recipient. Never share a PIN or OTP.','வாட்ஸ்அப்பில் அனுப்பவும். கடை மொத்தத் தொகையையும் பெறுநரையும் உறுதி செய்த பிறகே பணம் செலுத்துங்கள். ரகசிய எண்ணைப் பகிர வேண்டாம்.')}</small>}
  </div>;
}
