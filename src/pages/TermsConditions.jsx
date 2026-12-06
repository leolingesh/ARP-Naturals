import { Link } from 'react-router-dom';
import { FileText, ShieldAlert, Sparkles, CheckCircle, AlertTriangle, ArrowLeft, MessageCircle } from 'lucide-react';
import { BUSINESS_DETAILS } from '../data/business';
import { buildWhatsAppUrl } from '../config/whatsapp.js';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Magnet from '../components/reactbits/Magnet';

export default function TermsConditions() {
  return (
    <div className="policy-page">
      <div className="section-container">
        <div className="policy-top-nav">
          <Link to="/" className="policy-back-link">
            <ArrowLeft size={16} />
            <span>Back to Store</span>
          </Link>
        </div>

        {/* Owner Approval Notice Banner */}
        <div className="policy-draft-notice">
          <AlertTriangle size={20} className="draft-icon" />
          <div>
            <strong>DRAFT DOCUMENT – PENDING ARP NATURALS OWNER CONFIRMATION</strong>
            <p>
              These draft terms outline standard conditions for handcrafted products. Formal legal review, business registration jurisdiction, and commercial policies must be confirmed by Mrs. R. A. Aruna prior to commercial launch.
            </p>
          </div>
        </div>

        <div className="policy-header-block">
          <ShinyText text="Transparent Terms" className="section-kicker" speed={4.5} />
          <BlurText text="Terms & Conditions (Draft)" delay={30} className="policy-page-title" />
          <p className="policy-page-subtitle">
            Please review the standard terms governing purchases and custom soap inquiries from <strong>ARP Natural&apos;s Home Made Product</strong>.
          </p>
        </div>

        <div className="policy-content-card">
          <AnimatedContent distance={20} delay={50}>
            <div className="policy-section">
              <div className="policy-section-header">
                <FileText size={22} className="policy-icon" />
                <h2>1. Handmade Product Characteristics</h2>
              </div>
              <p>
                All soaps from ARP Natural&apos;s are genuinely handcrafted in small batches using traditional methods and natural plant oil formulations.
              </p>
              <ul>
                <li>Because we use natural herbs (Aavaram poo, Neem, Turmeric, Athimaduram, Beetroot) and unrefined oils, slight variations in natural color shade and cut texture are normal and celebrate the uniqueness of each handmade bar.</li>
                <li>Standard rate chart soap bars are approximately 100g each. Specialty Three Layer Soap is 120g.</li>
                <li><strong>Customized Soaps:</strong> All customized soap formulations requested for individual skin requirements carry an extra charge of Rs. 10 per bar.</li>
              </ul>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={100}>
            <div className="policy-section">
              <div className="policy-section-header">
                <ShieldAlert size={22} className="policy-icon" />
                <h2>2. Cosmetic Product Precaution &amp; Patch Testing</h2>
              </div>
              <div className="policy-highlight-box">
                <ShieldAlert size={20} className="highlight-icon" />
                <div>
                  <strong>Natural Product Patch Test Recommendation:</strong>
                  <p>
                    Our products are crafted with native botanical herbs and natural oils without harsh synthetic detergents or artificial fragrances. However, because individual skin sensitivities vary, we always recommend conducting a small skin patch test on the inner arm before full use.
                  </p>
                </div>
              </div>
              <p className="policy-disclaimer-sub">
                * Medical Disclaimer: ARP Natural&apos;s products are cosmetic personal care products crafted for gentle daily cleansing. They are not intended to diagnose, treat, cure, or prevent any medical condition or replace professional dermatological advice.
              </p>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={150}>
            <div className="policy-section">
              <div className="policy-section-header">
                <CheckCircle size={22} className="policy-icon" />
                <h2>3. Ordering &amp; Payment Terms</h2>
              </div>
              <ul>
                <li><strong>Pricing:</strong> Product prices displayed on this website reflect the official rate chart (Rs. 80 to Rs. 150 for soaps, Rs. 160 for Three Layer Soap, and Rs. 350 to Rs. 1400 for Herbal Hair Growth Oil).</li>
                <li><strong>Delivery Charges:</strong> Courier shipping charges are finalized transparently based on your destination PIN code and parcel weight before payment.</li>
                <li><strong>Payment:</strong> Payment is strictly via official UPI QR code. Cash on Delivery (COD) is not accepted.</li>
                <li><strong>Payment Status:</strong> Orders remain in <code>PAYMENT PENDING</code> status until actual bank credit is verified by the shop.</li>
              </ul>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={200}>
            <div className="policy-section">
              <div className="policy-section-header">
                <Sparkles size={22} className="policy-icon" />
                <h2>4. Intellectual Property &amp; Branding [Owner Confirmation Required]</h2>
              </div>
              <p>
                The ARP Natural&apos;s brand name, logo emblem, rate chart, and artisanal formulations are the proprietary work of founder R. A. Aruna under ARP Natural&apos;s Home Made Product.
              </p>
              <p className="policy-subtext-note">
                <em>[Pending Owner Confirmation: Registered legal entity details, official business address, and jurisdiction clause will be documented here upon formal commercial registration].</em>
              </p>
            </div>
          </AnimatedContent>

          <div className="policy-contact-box">
            <h3>Questions Regarding Terms?</h3>
            <p>Feel free to reach out to founder R. A. Aruna directly via WhatsApp.</p>
            <Magnet strength={12}>
              <a
                href={buildWhatsAppUrl("Hello R. A. Aruna, I have a question regarding ARP Natural's terms and conditions.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={18} />
                <span>Chat on WhatsApp (+91 {BUSINESS_DETAILS.phone})</span>
              </a>
            </Magnet>
          </div>
        </div>
      </div>
    </div>
  );
}
