import { Link } from 'react-router-dom';
import { Heart, Phone, ShieldCheck, Sparkles, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, LOCAL_WHATSAPP_NUMBER } from '../config/whatsapp.js';
import AnimatedContent from './reactbits/AnimatedContent';
import Magnet from './reactbits/Magnet';

const CURRENT_YEAR = 2026;

export default function Footer() {
  return (
    <footer className="site-footer">
      {/* Upper Brand Values Bar */}
      <div className="footer-values-bar">
        <div className="footer-values-container">
          <AnimatedContent distance={15} direction="vertical" delay={50}>
            <div className="value-item">
              <Sparkles className="value-icon" size={20} />
              <div>
                <span className="value-title">100% Natural & Handmade</span>
                <span className="value-subtitle">Traditional herbs, pure oils & zero chemicals</span>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={15} direction="vertical" delay={120}>
            <div className="value-item">
              <ShieldCheck className="value-icon" size={20} />
              <div>
                <span className="value-title">Safe for Whole Family</span>
                <span className="value-subtitle">Free from parabens & artificial fragrances</span>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={15} direction="vertical" delay={190}>
            <div className="value-item">
              <Heart className="value-icon" size={20} />
              <div>
                <span className="value-title">Customized Formulations</span>
                <span className="value-subtitle">All customized soaps extra Rs. 10</span>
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
              Homemade natural products crafted with pure love and traditional herbs. Use naturals care your skin and health.
            </p>
            <div className="footer-contact-mini">
              <div className="contact-mini-row">
                <span className="owner-tag">Founder & Artisan:</span>
                <strong>R. A. Aruna</strong>
              </div>
              <div className="contact-mini-row">
                <Phone size={16} />
                <span>{LOCAL_WHATSAPP_NUMBER} (WhatsApp Orders &amp; Inquiries)</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Handmade Soaps (100g)</h4>
            <ul className="footer-links">
              <li><Link to="/shop">View Complete 38-Soap Rate Chart</Link></li>
              <li><Link to="/shop?category=Herbal+%26+Traditional">Aavaram poo, Neem & Vettiver</Link></li>
              <li><Link to="/shop?category=Skin+Glow+%26+Brightening">ABC, Athimaduram & Papaya</Link></li>
              <li><Link to="/shop?category=Nourishing+%26+Milk+Soaps">Goat Milk with Saffron & Shea</Link></li>
              <li><Link to="/shop?category=Clarifying+%26+Detox">Charcoal & Multani Mitti</Link></li>
            </ul>
          </div>

          {/* Trust & Policies */}
          <div className="footer-col">
            <h4 className="footer-heading">Trust & Delivery Policies</h4>
            <ul className="footer-links">
              <li><Link to="/shipping-policy">Delivery & Shipping Policy</Link></li>
              <li><Link to="/refund-policy">Returns & Refund Policy</Link></li>
              <li><Link to="/privacy-policy">Privacy & Data Protection</Link></li>
              <li><Link to="/terms">Terms & Conditions</Link></li>
              <li><Link to="/contact#faqs">Frequently Asked Questions</Link></li>
            </ul>
          </div>

          {/* WhatsApp Direct Action */}
          <div className="footer-col whatsapp-col">
            <h4 className="footer-heading">Direct WhatsApp Order</h4>
            <p className="newsletter-desc">
              Have questions about which herbal soap or hair oil suits your skin? Chat directly with R. A. Aruna on WhatsApp.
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
                  <span>Chat on WhatsApp: {LOCAL_WHATSAPP_NUMBER}</span>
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
            © {CURRENT_YEAR} ARP Natural&apos;s Home Made Product. Handcrafted with love by R. A. Aruna. Contact: {LOCAL_WHATSAPP_NUMBER}.
          </p>
          <div className="footer-bottom-links">
            <Link to="/shipping-policy">Shipping</Link>
            <span className="dot-sep">•</span>
            <Link to="/refund-policy">Returns</Link>
            <span className="dot-sep">•</span>
            <Link to="/privacy-policy">Privacy</Link>
            <span className="dot-sep">•</span>
            <Link to="/terms">Terms</Link>
            <span className="dot-sep">•</span>
            <Link to="/admin" className="admin-footer-link">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
