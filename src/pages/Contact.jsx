import {usePreferences} from '../context/preferences';
import { useEffect, useState } from 'react';
import {
  Phone,
  MessageCircle,
  Send,
  ChevronDown,
  CheckCircle2,
  Sparkles,
  Heart
} from 'lucide-react';
import { FAQS } from '../data/products';
import { buildWhatsAppUrl, DISPLAY_WHATSAPP_NUMBER, LOCAL_WHATSAPP_NUMBER } from '../config/whatsapp.js';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Magnet from '../components/reactbits/Magnet';

export default function Contact() {
  const {t}=usePreferences();
  useEffect(()=>{if(window.location.hash==='#faqs') document.getElementById('faqs')?.scrollIntoView();},[]);
  const [openFaq, setOpenFaq] = useState(0);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    subject: 'Rate Chart Soaps',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  const handleToggleFaq = (index) => {
    setOpenFaq(openFaq === index ? -1 : index);
  };

  return (
    <div className="contact-page">
      {/* 1. Header Banner */}
      <section className="contact-hero-banner">
        <div className="section-container">
          <div className="contact-banner-content">
            <ShinyText
              text={t("Direct Contact with Founder","நிறுவனரை நேரடியாகத் தொடர்புகொள்ளுங்கள்")}
              className="section-kicker"
              speed={4.5}
            />
            <BlurText
              text={t("Connect with ARP Natural's","எங்களைத் தொடர்புகொள்ளுங்கள்")}
              delay={35}
              className="contact-banner-title"
            />
            <p className="contact-banner-desc">
              {t("Have questions regarding which homemade soap suits your skin or looking to place an order? Contact","உங்கள் சருமத்திற்கு ஏற்ற சோப்பு பற்றிக் கேட்க அல்லது ஆர்டர் செய்ய")} <strong>{t("R. A. Aruna","ஆர். ஏ. அருணா")}</strong> {t("directly via WhatsApp or phone.","அவர்களை வாட்ஸ்அப் அல்லது தொலைபேசியில் தொடர்புகொள்ளுங்கள்.")}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Contact Main Section: Info Cards & Form */}
      <section className="contact-main-section">
        <div className="section-container">
          <div className="contact-grid-layout">
            {/* Left: Studio Info & Direct WhatsApp */}
            <div className="contact-info-col">
              <AnimatedContent distance={20} direction="vertical" delay={50}>
                <h2 className="contact-col-heading">{t("Business Information","கடை விவரங்கள்")}</h2>
                <p className="contact-col-sub">
                  {t("Handcrafted homemade products made with natural herbs, cold-pressed oils, and pure love.","இயற்கை மூலிகைகள் மற்றும் எண்ணெய்களால் வீட்டில் தயாரிக்கப்பட்ட பொருட்கள்.")}
                </p>
              </AnimatedContent>

              <div className="contact-details-list">
                <AnimatedContent distance={25} direction="vertical" delay={100}>
                  <div className="contact-card">
                    <div className="contact-card-icon">
                      <Heart size={22} />
                    </div>
                    <div className="contact-card-body">
                      <h3 className="card-label">{t("Founder & Artisan","நிறுவனர் மற்றும் கைவினைஞர்")}</h3>
                      <p className="card-val"><strong>{t("R. A. Aruna","ஆர். ஏ. அருணா")}</strong></p>
                      <span className="card-val-sub">{t("ARP Natural's Home Made Product","ARP இயற்கை வீட்டுத் தயாரிப்புகள்")}</span>
                    </div>
                  </div>
                </AnimatedContent>

                <AnimatedContent distance={25} direction="vertical" delay={180}>
                  <div className="contact-card">
                    <div className="contact-card-icon">
                      <Phone size={22} />
                    </div>
                    <div className="contact-card-body">
                      <h3 className="card-label">{t("Direct Phone & WhatsApp","தொலைபேசி மற்றும் வாட்ஸ்அப்")}</h3>
                      <p className="card-val"><a href={`tel:+91${LOCAL_WHATSAPP_NUMBER}`}>{DISPLAY_WHATSAPP_NUMBER}</a></p>
                      <span className="card-val-sub">{t("Available for orders, custom soap requests & consultations","ஆர்டர், தனிப்பயன் சோப்பு மற்றும் பிற கேள்விகளுக்கு அழைக்கலாம்.")}</span>
                    </div>
                  </div>
                </AnimatedContent>

                <AnimatedContent distance={25} direction="vertical" delay={260}>
                  <div className="contact-card">
                    <div className="contact-card-icon">
                      <Sparkles size={22} />
                    </div>
                    <div className="contact-card-body">
                      <h3 className="card-label">{t("Customization Policy","தனிப்பயன் தயாரிப்பு")}</h3>
                      <p className="card-val">{t("All customized soaps extra Rs. 10","தனிப்பயன் சோப்புக்கு ₹10 கூடுதல்")}</p>
                      <span className="card-val-sub">{t("Formulated to your skin requirements on request","கோரிக்கைக்கு ஏற்ப உங்கள் சருமத்திற்கான கலவை.")}</span>
                    </div>
                  </div>
                </AnimatedContent>
              </div>

              {/* WhatsApp Direct Action Button */}
              <AnimatedContent distance={25} direction="vertical" delay={320}>
                <div className="whatsapp-feature-box">
                  <div className="whatsapp-box-header">
                    <div className="whatsapp-icon-wrap">
                      <MessageCircle size={24} />
                    </div>
                    <div>
                      <h3 className="whatsapp-box-title">{t("Order Directly on WhatsApp","வாட்ஸ்அப்பில் நேரடியாக ஆர்டர் செய்க")}</h3>
                      <p className="whatsapp-box-sub">
                        {t("Chat directly with R. A. Aruna for quick orders and friendly guidance.","ஆர்டர் செய்யவும் கேள்விகளுக்கும் அருணாவுடன் நேரடியாகப் பேசுங்கள்.")}
                      </p>
                    </div>
                  </div>

                  <Magnet strength={12} className="whatsapp-magnet-wrap">
                    <a
                      href={buildWhatsAppUrl("Hello R. A. Aruna, I would like to order from ARP Natural's")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="whatsapp-action-btn"
                    >
                      <MessageCircle size={18} />
                      <span>{t("Chat with Aruna","அருணாவுடன் பேசுங்கள்")}</span>
                    </a>
                  </Magnet>
                </div>
              </AnimatedContent>
            </div>

            {/* Right: Interactive Contact Form */}
            <div className="contact-form-col">
              <AnimatedContent distance={30} direction="vertical" delay={200}>
                <div className="form-wrapper-card">
                  <h2 className="form-card-title">{t("Send Us an Inquiry","உங்கள் கேள்வி")}</h2>
                  <p className="form-card-sub">
                    {t("Prepare your question here, then send it to Aruna on WhatsApp.","இங்கே கேள்வியை எழுதி வாட்ஸ்அப்பில் அனுப்புங்கள்.")}
                  </p>

                  {formSubmitted ? (
                    <div className="form-success-box">
                      <CheckCircle2 size={44} className="success-icon" />
                      <h3 className="success-title">{t("Your message is ready","செய்தி தயார்")}</h3>
                      <p className="success-desc">
                        {t("Open WhatsApp and tap Send to share your inquiry with Aruna.","வாட்ஸ்அப்பைத் திறந்து அனுப்பு பொத்தானை அழுத்துங்கள்.")}
                      </p>
                      <p className="inquiry-preview">{formData.message}</p>
                      <a className="btn btn-primary" target="_blank" rel="noopener noreferrer"
                        href={buildWhatsAppUrl([
                          `Hello Aruna, I have a question about ${formData.subject}.`,
                          formData.message.trim(),
                          `From: ${formData.name.trim()}`,
                          formData.phone.trim() && `Contact: ${formData.phone.trim()}`
                        ].filter(Boolean).join('\n'))}>
                        <MessageCircle size={16} /> {t("Continue to WhatsApp","வாட்ஸ்அப்பைத் திற")}
                      </a>
                      <button type="button" className="btn btn-outline" onClick={() => setFormSubmitted(false)}>
                        {t("Edit inquiry","திருத்து")}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="contact-form">
                      <div className="form-group">
                        <label htmlFor="name" className="form-label">
                          {t("Your Name","உங்கள் பெயர்")} <span className="req">*</span>
                        </label>
                        <input
                          id="name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder={t("Enter your name","பெயரை உள்ளிடுங்கள்")}
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="phone" className="form-label">
                          {t("Your WhatsApp / Phone Number","வாட்ஸ்அப் அல்லது தொலைபேசி எண்")} <span className="req">*</span>
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder={t("e.g. 9876543210","எ.கா. 9876543210")}
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="subject" className="form-label">
                          {t("Product of Interest","விரும்பும் பொருள்")}
                        </label>
                        <select
                          id="subject"
                          value={formData.subject}
                          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                          className="form-select"
                        >
                          <option value="Rate Chart Soaps">{t("Standard Soaps (100g Rate Chart)","சோப்புகள் (100 கிராம் விலைப்பட்டியல்)")}</option>
                          <option value="Three Layer Soap">{t("Three Layer Soap (Goat Milk & Saffron)","மூன்றடுக்கு சோப்பு (ஆட்டுப்பால் மற்றும் குங்குமப்பூ)")}</option>
                          <option value="Hair Growth Oil">{t("Herbal Hair Growth Oil (250ml/500ml/1000ml)","மூலிகைத் தலை எண்ணெய் (250, 500, 1000 மி.லி.)")}</option>
                          <option value="Custom Soap (+Rs 10)">{t("Customized Soaps (+Rs. 10)","தனிப்பயன் சோப்பு (+₹10)")}</option>
                          <option value="General Question">{t("General Skin Care Question","சருமப் பராமரிப்பு குறித்த கேள்வி")}</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="message" className="form-label">
                          {t("Your Message","உங்கள் செய்தி")} <span className="req">*</span>
                        </label>
                        <textarea
                          id="message"
                          rows="4"
                          required
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          placeholder={t("Mention the soaps you would like to order or any skin concerns...","விரும்பும் சோப்புகள் அல்லது கேள்வியை எழுதுங்கள்")}
                          className="form-textarea"
                        ></textarea>
                      </div>

                      <Magnet strength={12} className="submit-magnet-wrap">
                        <button type="submit" className="btn btn-primary submit-btn">
                          <Send size={16} />
                          <span>{t("Review inquiry","செய்தியைச் சரிபார்")}</span>
                        </button>
                      </Magnet>
                    </form>
                  )}
                </div>
              </AnimatedContent>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Comprehensive FAQs Section */}
      <section className="faq-section" id="faqs">
        <div className="section-container">
          <div className="section-header-centered">
            <ShinyText
              text={t("Frequently Asked Questions","அடிக்கடி கேட்கப்படும் கேள்விகள்")}
              className="section-kicker"
              speed={4.5}
            />
            <BlurText
              text={t("Answers & Product Guidance","பதில்களும் வழிகாட்டுதலும்")}
              delay={35}
              className="section-heading"
            />
          </div>

          <div className="faq-accordion-list">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <AnimatedContent
                  key={index}
                  distance={15}
                  direction="vertical"
                  delay={index * 60}
                >
                  <div
                    className={`faq-item ${isOpen ? 'open' : ''}`}
                    onClick={() => handleToggleFaq(index)}
                  >
                    <div className="faq-question-row">
                      <h3 className="faq-question">{t(faq.q,['தனிப்பயன் சோப்புகளை எப்படி ஆர்டர் செய்வது?', 'மூலிகைத் தலை எண்ணெயின் அளவும் விலையும் என்ன?', 'தினமும் பயன்படுத்தலாமா?', 'சோப்பின் எடை என்ன?', 'தயாரிப்பவர் யார்?'][index])}</h3>
                      <span className="faq-chevron">
                        <ChevronDown size={18} className={`chevron-icon ${isOpen ? 'rotated' : ''}`} />
                      </span>
                    </div>
                    {isOpen && (
                      <div className="faq-answer-body">
                        <p>{t(faq.a,['விரும்பும் மூலிகைக் கலவையை அருணாவிடம் வாட்ஸ்அப்பில் தெரிவியுங்கள். ஒரு சோப்புக்கு ₹10 கூடுதல்.', 'மூலிகை கூந்தல் பராமரிப்புப் பகுதியில் அளவைத் தேர்வு செய்தால் விலையும் இருப்பும் தெரியும்.', 'மூலிகை மற்றும் தாவர எண்ணெய்களால் தயாரிக்கப்படுகிறது. முதலில் சருமத்தின் சிறிய பகுதியில் சோதியுங்கள்.', 'வழக்கமான சோப்புகள் 100 கிராம். மூன்றடுக்கு சோப்பு 120 கிராம்.', 'ஆர். ஏ. அருணா அனைத்துப் பொருட்களையும் கையால் தயாரிக்கிறார்.'][index])}</p>
                      </div>
                    )}
                  </div>
                </AnimatedContent>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
