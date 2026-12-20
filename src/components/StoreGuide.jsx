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
        <p>{t("Reply in the same WhatsApp chat so the shop can find your order.", "உங்கள் ஆர்டரைக் கண்டறிய அதே வாட்ஸ்அப் உரையாடலில் பதிலளிக்கவும்.")}</p>
        <a className="btn btn-primary" href={buildWhatsAppUrl('Hello, I have a question about '+title.toLowerCase()+'.')} target="_blank" rel="noreferrer">{t("WhatsApp","வாட்ஸ்அப்")} {DISPLAY_WHATSAPP_NUMBER}</a>
      </div>
    </div>
  </div>;
}
