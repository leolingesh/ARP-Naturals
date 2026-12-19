import {Link} from 'react-router-dom';
import {buildWhatsAppUrl, DISPLAY_WHATSAPP_NUMBER} from '../config/whatsapp';

export default function StoreGuide({title,children}) {
  return <div className="policy-page">
    <div className="section-container store-guide">
      <Link className="policy-back-link" to="/shop">← Back to shop</Link>
      <h1>{title}</h1>
      <div className="policy-content-card">{children}</div>
      <div className="policy-contact-box">
        <h3>Questions about your order?</h3>
        <p>Keep your order reference handy when you contact R. A. Aruna.</p>
        <a className="btn btn-primary" href={buildWhatsAppUrl('Hello, I have a question about '+title.toLowerCase()+'.')} target="_blank" rel="noreferrer">WhatsApp {DISPLAY_WHATSAPP_NUMBER}</a>
        <Link to="/account" className="store-action">My orders</Link>
      </div>
    </div>
  </div>;
}
