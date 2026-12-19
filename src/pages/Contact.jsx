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
              text="Direct Contact with Founder"
              className="section-kicker"
              speed={4.5}
            />
            <BlurText
              text="Connect with ARP Natural's"
              delay={35}
              className="contact-banner-title"
            />
            <p className="contact-banner-desc">
              Have questions regarding which homemade soap suits your skin or looking to place an order? Contact <strong>R. A. Aruna</strong> directly via WhatsApp or phone.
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
                <h2 className="contact-col-heading">Business Information</h2>
                <p className="contact-col-sub">
                  Handcrafted homemade products made with natural herbs, cold-pressed oils, and pure love.
                </p>
              </AnimatedContent>

              <div className="contact-details-list">
                <AnimatedContent distance={25} direction="vertical" delay={100}>
                  <div className="contact-card">
                    <div className="contact-card-icon">
                      <Heart size={22} />
                    </div>
                    <div className="contact-card-body">
                      <h3 className="card-label">Founder & Artisan</h3>
                      <p className="card-val"><strong>R. A. Aruna</strong></p>
                      <span className="card-val-sub">ARP Natural&apos;s Home Made Product</span>
                    </div>
                  </div>
                </AnimatedContent>

                <AnimatedContent distance={25} direction="vertical" delay={180}>
                  <div className="contact-card">
                    <div className="contact-card-icon">
                      <Phone size={22} />
                    </div>
                    <div className="contact-card-body">
                      <h3 className="card-label">Direct Phone & WhatsApp</h3>
                      <p className="card-val"><a href={`tel:+91${LOCAL_WHATSAPP_NUMBER}`}>{DISPLAY_WHATSAPP_NUMBER}</a></p>
                      <span className="card-val-sub">Available for orders, custom soap requests & consultations</span>
                    </div>
                  </div>
                </AnimatedContent>

                <AnimatedContent distance={25} direction="vertical" delay={260}>
                  <div className="contact-card">
                    <div className="contact-card-icon">
                      <Sparkles size={22} />
                    </div>
                    <div className="contact-card-body">
                      <h3 className="card-label">Customization Policy</h3>
                      <p className="card-val">All customized soaps extra Rs. 10</p>
                      <span className="card-val-sub">Formulated to your skin requirements on request</span>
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
                      <h3 className="whatsapp-box-title">Order Directly on WhatsApp</h3>
                      <p className="whatsapp-box-sub">
                        Chat directly with R. A. Aruna for quick orders and friendly guidance.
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
                      <span>Chat with Aruna</span>
                    </a>
                  </Magnet>
                </div>
              </AnimatedContent>
            </div>

            {/* Right: Interactive Contact Form */}
            <div className="contact-form-col">
              <AnimatedContent distance={30} direction="vertical" delay={200}>
                <div className="form-wrapper-card">
                  <h2 className="form-card-title">Send Us an Inquiry</h2>
                  <p className="form-card-sub">
                    Prepare your question here, then send it to Aruna on WhatsApp.
                  </p>

                  {formSubmitted ? (
                    <div className="form-success-box">
                      <CheckCircle2 size={44} className="success-icon" />
                      <h3 className="success-title">Your message is ready</h3>
                      <p className="success-desc">
                        Open WhatsApp and tap Send to share your inquiry with Aruna.
                      </p>
                      <p className="inquiry-preview">{formData.message}</p>
                      <a className="btn btn-primary" target="_blank" rel="noopener noreferrer"
                        href={buildWhatsAppUrl([
                          `Hello Aruna, I have a question about ${formData.subject}.`,
                          formData.message.trim(),
                          `From: ${formData.name.trim()}`,
                          formData.phone.trim() && `Contact: ${formData.phone.trim()}`
                        ].filter(Boolean).join('\n'))}>
                        <MessageCircle size={16} /> Continue to WhatsApp
                      </a>
                      <button type="button" className="btn btn-outline" onClick={() => setFormSubmitted(false)}>
                        Edit inquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="contact-form">
                      <div className="form-group">
                        <label htmlFor="name" className="form-label">
                          Your Name <span className="req">*</span>
                        </label>
                        <input
                          id="name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Enter your name"
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="phone" className="form-label">
                          Your WhatsApp / Phone Number <span className="req">*</span>
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="e.g. 9876543210"
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="subject" className="form-label">
                          Product of Interest
                        </label>
                        <select
                          id="subject"
                          value={formData.subject}
                          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                          className="form-select"
                        >
                          <option value="Rate Chart Soaps">Standard Soaps (100g Rate Chart)</option>
                          <option value="Three Layer Soap">Three Layer Soap (Goat Milk & Saffron)</option>
                          <option value="Hair Growth Oil">Herbal Hair Growth Oil (250ml/500ml/1000ml)</option>
                          <option value="Custom Soap (+Rs 10)">Customized Soaps (+Rs. 10)</option>
                          <option value="General Question">General Skin Care Question</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="message" className="form-label">
                          Your Message <span className="req">*</span>
                        </label>
                        <textarea
                          id="message"
                          rows="4"
                          required
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          placeholder="Mention the soaps you would like to order or any skin concerns..."
                          className="form-textarea"
                        ></textarea>
                      </div>

                      <Magnet strength={12} className="submit-magnet-wrap">
                        <button type="submit" className="btn btn-primary submit-btn">
                          <Send size={16} />
                          <span>Review inquiry</span>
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
              text="Frequently Asked Questions"
              className="section-kicker"
              speed={4.5}
            />
            <BlurText
              text="Answers & Product Guidance"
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
                      <h3 className="faq-question">{faq.q}</h3>
                      <span className="faq-chevron">
                        <ChevronDown size={18} className={`chevron-icon ${isOpen ? 'rotated' : ''}`} />
                      </span>
                    </div>
                    {isOpen && (
                      <div className="faq-answer-body">
                        <p>{faq.a}</p>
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
