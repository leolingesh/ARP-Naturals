import Install from './Install';
import {usePreferences} from '../context/preferences';
import { Link } from 'react-router-dom';
import { Heart, Phone, ShieldCheck, Sparkles, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, LOCAL_WHATSAPP_NUMBER } from '../config/whatsapp.js';
import AnimatedContent from './reactbits/AnimatedContent';
import Magnet from './reactbits/Magnet';

const CURRENT_YEAR = 2026;

export default function Footer() {
  const {t}=usePreferences();
  return (
    <footer className="site-footer">
      {/* Upper Brand Values Bar */}
      <div className="footer-values-bar">
        <div className="footer-values-container">
          <AnimatedContent distance={15} direction="vertical" delay={50}>
            <div className="value-item">
              <Sparkles className="value-icon" size={20} />
              <div>
                <span className="value-title">{t("100% Natural & Handmade","இயற்கைக் கைவினை")}</span>
                <span className="value-subtitle">{t("Traditional herbs, pure oils & zero chemicals","பாரம்பரிய மூலிகைகளும் தூய எண்ணெய்களும்")}</span>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={15} direction="vertical" delay={120}>
            <div className="value-item">
              <ShieldCheck className="value-icon" size={20} />
              <div>
                <span className="value-title">{t("Safe for Whole Family","குடும்பத்திற்காக")}</span>
                <span className="value-subtitle">{t("Free from parabens & artificial fragrances","பாரபென் மற்றும் செயற்கை மணம் சேர்க்கப்படவில்லை")}</span>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={15} direction="vertical" delay={190}>
            <div className="value-item">
              <Heart className="value-icon" size={20} />
              <div>
                <span className="value-title">{t("Customized Formulations","தனிப்பயன் கலவைகள்")}</span>
                <span className="value-subtitle">{t("All customized soaps extra Rs. 10","தனிப்பயன் சோப்புக்கு ₹10 கூடுதல்")}</span>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="footer-main">
        <div className="footer-container">
          {/* Brand info */}
          <div className="footer-col brand-col">
            <Link to="/" className="footer-logo-row">
              <img src="/images/brand/emblem-small.webp" alt="ARP Natural's" className="footer-logo-img" />
              <span className="footer-logo">ARP Natural&apos;s</span>
            </Link>
            <p className="footer-bio">
              {t("Homemade natural products crafted with pure love and traditional herbs. Use naturals care your skin and health.","தூய எண்ணெய்கள் மற்றும் பாரம்பரிய மூலிகைகளால் வீட்டில் தயாரிக்கப்பட்ட இயற்கைப் பொருட்கள்.")}
            </p>
            <div className="footer-contact-mini">
              <div className="contact-mini-row">
                <span className="owner-tag">{t("Founder & Artisan:","நிறுவனர் மற்றும் கைவினைஞர்")}</span>
                <strong>{t("R. A. Aruna","ஆர். ஏ. அருணா")}</strong>
              </div>
              <div className="contact-mini-row">
                <Phone size={16} />
                <span>{LOCAL_WHATSAPP_NUMBER} {t("(WhatsApp Orders & Inquiries)","(வாட்ஸ்அப் ஆர்டர்கள் மற்றும் கேள்விகள்)")}</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">{t("Handmade Soaps (100g)","கைவினை சோப்புகள் (100 கிராம்)")}</h4>
            <ul className="footer-links">
              <li><Link to="/shop">{t("See all products and prices","அனைத்துப் பொருட்களும் விலைகளும்")}</Link></li>
              <li><Link to="/shop?category=Herbal+%26+Traditional">{t("Aavaram poo, Neem & Vettiver","ஆவாரம்பூ, வேம்பு, வெட்டிவேர்")}</Link></li>
              <li><Link to="/shop?category=Skin+Glow+%26+Brightening">{t("ABC, Athimaduram & Papaya","ஏபிசி, அதிமதுரம், பப்பாளி")}</Link></li>
              <li><Link to="/shop?category=Nourishing+%26+Milk+Soaps">{t("Goat Milk with Saffron & Shea","ஆட்டுப்பால், குங்குமப்பூ, ஷியா")}</Link></li>
              <li><Link to="/shop?category=Clarifying+%26+Detox">{t("Charcoal & Multani Mitti","கரி மற்றும் முல்தானி மிட்டி")}</Link></li>
            </ul>
          </div>

          {/* Trust & Policies */}
          <div className="footer-col">
            <h4 className="footer-heading">{t("Trust & Delivery Policies","கொள்கைகளும் விநியோகமும்")}</h4>
            <ul className="footer-links">
              <li><Link to="/shipping-policy">{t("Delivery & Shipping Policy","விநியோக விதிகள்")}</Link></li>
              <li><Link to="/refund-policy">{t("Returns & Refund Policy","திருப்பி அனுப்புதல் மற்றும் பணம் திரும்பப் பெறுதல்")}</Link></li>
              <li><Link to="/privacy-policy">{t("Privacy & Data Protection","தனியுரிமை மற்றும் தரவுப் பாதுகாப்பு")}</Link></li>
              <li><Link to="/terms">{t("Terms & Conditions","விதிமுறைகள்")}</Link></li>
              <li><Link to="/gallery">{t("Gallery","படங்கள்")}</Link></li>
              <Install/>
              <li><Link to="/contact#faqs">{t("Frequently Asked Questions","அடிக்கடி கேட்கப்படும் கேள்விகள்")}</Link></li>
            </ul>
          </div>

          {/* WhatsApp Direct Action */}
          <div className="footer-col whatsapp-col">
            <h4 className="footer-heading">{t("Direct WhatsApp Order","வாட்ஸ்அப் ஆர்டர்")}</h4>
            <p className="newsletter-desc">
              {t("Have questions about which herbal soap or hair oil suits your skin? Chat directly with R. A. Aruna on WhatsApp.","எந்த சோப்பு அல்லது எண்ணெய் உங்களுக்கு ஏற்றது? அருணாவுடன் வாட்ஸ்அப்பில் பேசுங்கள்.")}
            </p>
            <div className="whatsapp-quick-link">
              <Magnet strength={10}>
                <a
                  href={buildWhatsAppUrl("Hello R. A. Aruna, I would like to order from ARP Natural's")}
                  target="_blank"
                  rel="noreferrer"
                  className="whatsapp-btn-footer-card"
                >
                  <MessageCircle size={18} />
                  <span>{t("Chat on WhatsApp:","வாட்ஸ்அப்பில் பேசுங்கள்")} {LOCAL_WHATSAPP_NUMBER}</span>
                </a>
              </Magnet>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom / Disclaimer */}
      <div className="footer-bottom">
        <div className="footer-bottom-container">
          <p className="copyright-text">
            © {CURRENT_YEAR} {t("ARP Natural's Home Made Product. Handcrafted with love by R. A. Aruna. Contact:","ARP இயற்கை வீட்டுத் தயாரிப்புகள். அன்புடன் கையால் தயாரிக்கப்பட்டவை.")} {LOCAL_WHATSAPP_NUMBER}.
          </p>
          <div className="footer-bottom-links">
            <Link to="/shipping-policy">{t("Shipping","விநியோகம்")}</Link>
            <span className="dot-sep">•</span>
            <Link to="/refund-policy">{t("Returns","திருப்பி அனுப்புதல்")}</Link>
            <span className="dot-sep">•</span>
            <Link to="/privacy-policy">{t("Privacy","தனியுரிமை")}</Link>
            <span className="dot-sep">•</span>
            <Link to="/terms">{t("Terms","விதிகள்")}</Link>
            <span className="dot-sep">•</span>
            <Link to="/admin" className="admin-footer-link">
              {t("Admin Portal","கடை நிர்வாகம்")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
