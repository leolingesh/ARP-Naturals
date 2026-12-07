import { Link } from 'react-router-dom';
import { Lock, Shield, Database, Eye, AlertTriangle, ArrowLeft, MessageCircle } from 'lucide-react';
import { BUSINESS_DETAILS } from '../data/business';
import { buildWhatsAppUrl } from '../config/whatsapp.js';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Magnet from '../components/reactbits/Magnet';

export default function PrivacyPolicy() {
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
              This privacy policy draft describes current frontend data handling and minimal customer data collection. Legal review and registered business details must be confirmed by Mrs. R. A. Aruna prior to commercial launch.
            </p>
          </div>
        </div>

        <div className="policy-header-block">
          <ShinyText text="Your Privacy Matters" className="section-kicker" speed={4.5} />
          <BlurText text="Privacy & Data Policy (Draft)" delay={30} className="policy-page-title" />
          <p className="policy-page-subtitle">
            ARP Natural&apos;s respects your personal privacy. We maintain minimal data collection designed solely to deliver your orders safely.
          </p>
        </div>

        <div className="policy-content-card">
          <AnimatedContent distance={20} delay={50}>
            <div className="policy-section">
              <div className="policy-section-header">
                <Database size={22} className="policy-icon" />
                <h2>1. Information We Collect</h2>
              </div>
              <p>When you place an order on our website, we only collect details necessary to fulfill your parcel delivery:</p>
              <ul>
                <li><strong>Full Name:</strong> For address labeling and package recipient identification.</li>
                <li><strong>Mobile Number:</strong> For WhatsApp order coordination, UPI payment verification, and courier contact.</li>
                <li><strong>Delivery Postal Address &amp; PIN Code:</strong> For calculating courier charges and delivery.</li>
                <li><strong>Account email:</strong> Used to sign in and confirm your account. A separate delivery email is optional.</li>
              </ul>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={100}>
            <div className="policy-section">
              <div className="policy-section-header">
                <Lock size={22} className="policy-icon" />
                <h2>2. Zero Financial Data Storage</h2>
              </div>
              <div className="policy-highlight-box">
                <Shield size={20} className="highlight-icon" />
                <div>
                  <strong>No Sensitive Bank or Card Data is Ever Collected:</strong>
                  <p>
                    This website does NOT collect, process, or store credit card numbers, debit card details, CVVs, net-banking credentials, or UPI PINs. All payments occur safely within your own UPI app (GPay, PhonePe, Paytm, BHIM) when you scan the official QR code sent directly by R. A. Aruna.
                  </p>
                </div>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={150}>
            <div className="policy-section">
              <div className="policy-section-header">
                <Eye size={22} className="policy-icon" />
                <h2>3. How Information is Handled [Owner Confirmation Required]</h2>
              </div>
              <ul>
                <li>We do NOT sell, rent, or trade your personal information to third-party advertisers.</li>
                <li>Delivery address details are used exclusively for package transit and WhatsApp coordination.</li>
                <li>Supabase stores your account and order history. Your delivery details, itemized bill and status are accessible to you and authorized store administrators. This tab keeps a checkout draft during your session.</li>
                <li>Local shopping cart data is saved in your browser&apos;s <code>localStorage</code> for your convenience and can be cleared at any time.</li>
                <li><em>[Pending Owner Confirmation: Formally registered business address and official business email will be documented here upon commercial launch].</em></li>
              </ul>
            </div>
          </AnimatedContent>

          <div className="policy-contact-box">
            <h3>Privacy Questions or Data Inquiries?</h3>
            <p>Contact Mrs. R. A. Aruna directly with any privacy questions or requests regarding your contact records.</p>
            <Magnet strength={12}>
              <a
                href={buildWhatsAppUrl("Hello R. A. Aruna, I have a question regarding customer data privacy.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={18} />
                <span>Contact via WhatsApp (+91 {BUSINESS_DETAILS.phone})</span>
              </a>
            </Magnet>
          </div>
        </div>
      </div>
    </div>
  );
}
