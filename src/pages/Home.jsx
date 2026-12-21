import {tamilCreations} from '../data/tamil';
import {CatalogSection} from '../components/CatalogSection';
import {usePreferences} from '../context/preferences';
import { useCatalog } from '../context/useCatalog';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { CUSTOM_CREATIONS } from '../data/products';
import BotanicalRail from '../components/BotanicalRail';
import { buildWhatsAppUrl, DISPLAY_WHATSAPP_NUMBER } from '../config/whatsapp.js';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Magnet from '../components/reactbits/Magnet';

const FEATURED_PRODUCT_IDS = [
  'soap-4',
  'soap-9',
  'soap-specialty',
  'soap-26',
  'soap-30',
  'oil-250',
];

export default function Home() {
  const {t}=usePreferences();
  const { products: PRODUCTS } = useCatalog();
  // Featured products for the homepage
  const featuredProducts = FEATURED_PRODUCT_IDS
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div className="home-page">
      <section className="store-intro" aria-labelledby="store-heading">
        <div className="store-intro-inner">
          <div className="store-intro-copy">
            <h1 id="store-heading"> {t('Handmade soaps','கைவினை சோப்புகள்')}<br /><em>{t('& herbal hair oil.','மூலிகை தலை எண்ணெய்')}</em></h1>
            <p>{t('From Aavaram poo to goat milk and saffron, explore the small-batch collection made by R. A. Aruna.','ஆவாரம்பூ முதல் ஆட்டுப்பால் மற்றும் குங்குமப்பூ வரை, ஆர். ஏ. அருணா தயாரிக்கும் கைவினைப் பொருட்கள்.')}</p>
            <div className="store-intro-links">
              <Link to="/shop" className="btn btn-primary">{t('Shop all products','அனைத்தையும் காண்க')} <ArrowRight size={17} /></Link>
              <Link to="/product/oil-250" className="store-text-link">{t('Explore hair oil','தலை எண்ணெய்')}</Link>
            </div>
          </div>
          <BotanicalRail />
        </div>
      </section>

      <section className="founder-section" aria-labelledby="founder-name">
        <AnimatedContent distance={18} className="founder-inner">
          <img src="/images/brand/aruna-home.webp" width="720" height="900"
            loading="lazy" decoding="async" alt={t('R. A. Aruna', 'ஆர். ஏ. அருணா')} />
          <div>
            <span className="section-kicker">{t('Meet the founder', 'நிறுவனரைச் சந்திப்போம்')}</span>
            <h2 id="founder-name">{t('R. A. Aruna', 'ஆர். ஏ. அருணா')}</h2>
            <p>{t('Aruna makes our soaps and herbal hair oil by hand, in small batches. Have a favourite ingredient in mind? You can ask her directly about a custom soap.', 'அருணா சோப்புகளையும் மூலிகைத் தலை எண்ணெயையும் சிறிய அளவில் கையால் தயாரிக்கிறார். உங்களுக்குப் பிடித்த மூலிகையைச் சேர்த்து சோப்பு செய்ய விரும்பினால் அவரிடமே கேட்கலாம்.')}</p>
            <Link to="/about" className="view-all-link">
              {t('Our story', 'எங்கள் கதை')} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </AnimatedContent>
      </section>

      {/* 3. FEATURED PRODUCTS GRID */}
      <section className="featured-section">
        <div className="section-container">
          <div className="section-header-flex">
            <div>
              <h2 className="section-heading">{t("Featured products","சிறப்புப் பொருட்கள்")}</h2>
            </div>
            <Link to="/shop" className="view-all-link">
              <span>{t("View all products","அனைத்துப் பொருட்களையும் காண்க")}</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <CatalogSection>
          <div className="products-grid">
            {featuredProducts.map((soap, idx) => (
              <AnimatedContent key={soap.id} distance={20} delay={idx * 70} duration={0.5}>
                <ProductCard product={soap} />
              </AnimatedContent>
            ))}
          </div>
          </CatalogSection>
        </div>
      </section>

      <section className="order-guide" aria-labelledby="order-guide-title">
        <div className="section-container">
          <h2 id="order-guide-title">{t("How to order","ஆர்டர் செய்வது எப்படி?")}</h2>
          <ol>
            <li><strong>{t("Build your bag","பையில் சேருங்கள்")}</strong><span>{t("Choose your products and quantities.", "பொருட்களையும் எண்ணிக்கையையும் தேர்வு செய்யுங்கள்.")}</span></li>
            <li><strong>{t("Send your order","ஆர்டரை அனுப்புங்கள்")}</strong><span>{t("Review your delivery details and share the bill image on WhatsApp.", "முகவரியைச் சரிபார்த்து பில் படத்தை வாட்ஸ்அப்பில் அனுப்புங்கள்.")}</span></li>
            <li><strong>{t("Confirm and pay","உறுதி செய்து பணம் செலுத்துங்கள்")}</strong><span>{t("Confirm delivery, total and payment details with the shop on WhatsApp.", "விநியோகம், மொத்தத் தொகை, பணம் செலுத்தும் முறை ஆகியவற்றை வாட்ஸ்அப்பில் உறுதி செய்யுங்கள்.")}</span></li>
          </ol>
        </div>
      </section>

      {/* 6. STUDIO & CUSTOM CREATIONS SHOWCASE */}
      <section className="custom-creations-section">
        <div className="section-container">
          <AnimatedContent distance={20} duration={0.6}>
            <div className="section-header-centered">
              <h2 className="section-heading">{t("Custom & Studio Creations","தனிப்பயன் சிறப்புத் தயாரிப்புகள்")}</h2>
              <p className="section-subtext">
                {t("Layered & floral specialty soaps, herbal powders, and facial care crafted in small batches by R. A. Aruna. Images are illustrative. Enquire via WhatsApp.","அடுக்குச் சோப்புகள், மலர் சோப்புகள், மூலிகைப் பொடிகள், முகப் பராமரிப்புப் பொருட்களை ஆர். ஏ. அருணா சிறிய தொகுதிகளாகத் தயாரிக்கிறார். படங்கள் விளக்கத்திற்காக மட்டுமே. வாட்ஸ்அப்பில் கேட்கலாம்.")}
              </p>
            </div>
          </AnimatedContent>

          <div className="custom-creations-grid">
            {t(CUSTOM_CREATIONS,tamilCreations).map((item, idx) => (
              <AnimatedContent key={item.id} distance={20} delay={idx * 90} duration={0.55}>
                <article className="creation-card">
                  <div className="creation-img-wrap">
                    <img src={item.image} alt={item.name} loading="lazy" />
                    <span className="creation-tag">{item.tag}</span>
                  </div>
                  <div className="creation-body">
                    <h3 className="creation-title">{item.name}</h3>
                    <p className="creation-subtitle">{item.subtitle}</p>
                    <a
                      href={buildWhatsAppUrl(`Hello R. A. Aruna, I would like to inquire about ${item.name}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="creation-enquire-link"
                    >
                      <MessageCircle size={15} />
                      <span>{t("Enquire on WhatsApp","வாட்ஸ்அப்பில் கேளுங்கள்")}</span>
                    </a>
                  </div>
                </article>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      {/* 7. DIRECT WHATSAPP CONSULTATION & CUSTOM ORDERS (Replaces unverified testimonials) */}
      <section className="custom-orders-section">
        <div className="section-container">
          <AnimatedContent distance={20} duration={0.6}>
            <div className="custom-orders-box">
              <div className="custom-orders-content">
                <span className="section-kicker">{t("Direct Contact with Founder","நிறுவனரை நேரடியாகத் தொடர்புகொள்ளுங்கள்")}</span>
                <h2 className="custom-orders-title">{t("Need a Custom Soap or Consultation?","உங்களுக்கான சோப்பு அல்லது ஆலோசனை வேண்டுமா?")}</h2>
                <p className="custom-orders-sub">
                  {t("Have specific skin needs or want a customized blend of native herbs? Talk directly with artisan","உங்கள் சருமத்திற்கு ஏற்ற மூலிகைக் கலவை தேவைப்பட்டால்")} <strong>{t("R. A. Aruna","ஆர். ஏ. அருணா")}</strong> {t("on WhatsApp. All customized soaps are handcrafted for an extra Rs. 10 per bar.","அவர்களிடம் வாட்ஸ்அப்பில் பேசுங்கள். தனிப்பயன் சோப்பு ஒன்றுக்கு ₹10 கூடுதல்.")}
                </p>
                <div className="custom-orders-actions">
                  <Magnet magnetStrength={0.2} activeRadius={50}>
                    <a
                      href={buildWhatsAppUrl("Hello R. A. Aruna, I would like to inquire about a customized soap.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      <MessageCircle size={18} />
                      <span>{t("Chat on WhatsApp (","வாட்ஸ்அப்பில் பேசுங்கள் (")}{DISPLAY_WHATSAPP_NUMBER})</span>
                    </a>
                  </Magnet>
                  <Link to="/contact" className="btn btn-outline" style={{ color: '#2B2E2A', borderColor: '#C8BFB3' }}>
                    <span>{t("View Studio Contact","தொடர்பு விவரங்கள்")}</span>
                  </Link>
                </div>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>
    </div>
  );
}
