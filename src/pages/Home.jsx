import {CatalogSection} from '../components/CatalogSection';
import {usePreferences} from '../context/preferences';
import { useCatalog } from '../context/useCatalog';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { CUSTOM_CREATIONS } from '../data/products';
import { SITE_ASSETS } from '../config/images.js';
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
  // Curated studio-photographed products for the homepage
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
          <img className="store-intro-photo" src={SITE_ASSETS.heroShowcase} alt="Handmade floral soaps in red, gold and green" width={760} height={600} fetchPriority="high" />
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS GRID */}
      <section className="featured-section">
        <div className="section-container">
          <div className="section-header-flex">
            <div>
              <h2 className="section-heading">Featured products</h2>
            </div>
            <Link to="/shop" className="view-all-link">
              <span>View all products</span>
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
          <h2 id="order-guide-title">How to order</h2>
          <ol>
            <li><strong>Build your bag</strong><span>Choose your products and add a courier address.</span></li>
            <li><strong>Send your order</strong><span>Review your receipt, then tap Send in WhatsApp.</span></li>
            <li><strong>Confirm and pay</strong><span>Delivery is ₹50–₹60/kg. Once the shop confirms the total, pay via UPI in My orders.</span></li>
          </ol>
        </div>
      </section>

      {/* 6. STUDIO & CUSTOM CREATIONS SHOWCASE */}
      <section className="custom-creations-section">
        <div className="section-container">
          <AnimatedContent distance={20} duration={0.6}>
            <div className="section-header-centered">
              <h2 className="section-heading">Custom &amp; Studio Creations</h2>
              <p className="section-subtext">
                Layered &amp; floral specialty soaps, herbal powders, and facial care crafted in small batches by R. A. Aruna. Available on request via WhatsApp.
              </p>
            </div>
          </AnimatedContent>

          <div className="custom-creations-grid">
            {CUSTOM_CREATIONS.map((item, idx) => (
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
                      <span>Enquire on WhatsApp</span>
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
                <span className="section-kicker">Direct Contact with Founder</span>
                <h2 className="custom-orders-title">Need a Custom Soap or Consultation?</h2>
                <p className="custom-orders-sub">
                  Have specific skin needs or want a customized blend of native herbs? Talk directly with artisan <strong>R. A. Aruna</strong> on WhatsApp. All customized soaps are handcrafted for an extra Rs. 10 per bar.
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
                      <span>Chat on WhatsApp ({DISPLAY_WHATSAPP_NUMBER})</span>
                    </a>
                  </Magnet>
                  <Link to="/contact" className="btn btn-outline" style={{ color: '#2B2E2A', borderColor: '#C8BFB3' }}>
                    <span>View Studio Contact</span>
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
