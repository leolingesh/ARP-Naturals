import {usePreferences} from '../context/preferences';
import {Link} from 'react-router-dom';
import {buildWhatsAppUrl, DISPLAY_WHATSAPP_NUMBER} from '../config/whatsapp';

export default function StoreGuide({title,children}) {
  const {t}=usePreferences();
  return <div className="policy-page">
    <div className="section-container store-guide">
      <Link className="policy-back-link" to="/shop">{t("← Back to shop","← கடைக்குத் திரும்பு")}</Link>
      <h1>{title}</h1>
      <div className="policy-content-card">{children}</div>
      <div className="policy-contact-box">
        <h3>{t("Questions about your order?","ஆர்டர் குறித்த கேள்விகளா?")}</h3>
        <p>{t("Keep your order reference handy when you contact R. A. Aruna.","கடையைத் தொடர்புகொள்ளும்போது ஆர்டர் எண்ணைத் தயாராக வைத்திருங்கள்.")}</p>
        <a className="btn btn-primary" href={buildWhatsAppUrl('Hello, I have a question about '+title.toLowerCase()+'.')} target="_blank" rel="noreferrer">{t("WhatsApp","வாட்ஸ்அப்")} {DISPLAY_WHATSAPP_NUMBER}</a>
        <Link to="/account" className="store-action">{t("My orders","என் ஆர்டர்கள்")}</Link>
      </div>
    </div>
  </div>;
}
