import { Link } from 'react-router-dom';
import { Truck, AlertTriangle, Clock, MapPin, AlertCircle, ArrowLeft, MessageCircle } from 'lucide-react';
import { BUSINESS_DETAILS } from '../data/business';
import { buildWhatsAppUrl } from '../config/whatsapp.js';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Magnet from '../components/reactbits/Magnet';

export default function ShippingPolicy() {
  return (
    <div className="policy-page">
      <div className="section-container">
        {/* Navigation Breadcrumb */}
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
              This shipping draft outlines standard operating practices for handcrafted homemade goods. Specific courier partners, transit windows, and packaging materials must be formally approved by Mrs. R. A. Aruna prior to commercial launch.
            </p>
          </div>
        </div>

        {/* Header Banner */}
        <div className="policy-header-block">
          <ShinyText text="Customer Trust & Transparency" className="section-kicker" speed={4.5} />
          <BlurText text="Delivery & Shipping Policy (Draft)" delay={30} className="policy-page-title" />
          <p className="policy-page-subtitle">
            Every bar of soap and bottle of herbal hair oil from <strong>ARP Natural&apos;s</strong> is handcrafted in small batches by founder R. A. Aruna and packaged with care.
          </p>
        </div>

        {/* Policy Content */}
        <div className="policy-content-card">
          <AnimatedContent distance={20} delay={50}>
            <div className="policy-section">
              <div className="policy-section-header">
                <Truck size={22} className="policy-icon" />
                <h2>1. Delivery Charges Policy</h2>
              </div>
              <p>
                Because ARP Natural&apos;s operates on genuine handcrafted micro-batch production, <strong>delivery charges are not an arbitrary flat fee</strong>.
              </p>
              <div className="policy-highlight-box">
                <AlertCircle size={20} className="highlight-icon" />
                <div>
                  <strong>Confirmed Directly on WhatsApp:</strong>
                  <p>
                    Courier shipping charges depend directly on your destination PIN code and parcel weight (in grams). The exact fee is calculated transparently and confirmed with you directly on WhatsApp (+91 {BUSINESS_DETAILS.phone}) before payment.
                  </p>
                </div>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={100}>
            <div className="policy-section">
              <div className="policy-section-header">
                <Clock size={22} className="policy-icon" />
                <h2>2. Order Processing & Dispatch [Owner Confirmation Required]</h2>
              </div>
              <ul>
                <li><strong>Order Placement:</strong> Customer submits delivery details via website checkout and clicks &quot;Proceed with WhatsApp&quot;.</li>
                <li><strong>Manual Review:</strong> Mrs. R. A. Aruna reviews product stock and calculates courier charges.</li>
                <li><strong>Payment:</strong> Payment is made directly via official UPI QR code.</li>
                <li><strong>Dispatch Window:</strong> Standard dispatch target is 24–48 business hours post-payment verification <em>[Pending Owner SLA Confirmation]</em>.</li>
                <li><strong>Courier Partners:</strong> Shipped via domestic courier services or India Post <em>[Specific courier partner list pending Owner Confirmation]</em>.</li>
              </ul>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={150}>
            <div className="policy-section">
              <div className="policy-section-header">
                <AlertCircle size={22} className="policy-icon" />
                <h2>3. Cash on Delivery (COD) Policy</h2>
              </div>
              <p>
                <strong>Cash on Delivery (COD) is NOT available.</strong> As a small homemade business crafting authentic natural goods with raw botanical butters and herbs, all orders are prepaid via official UPI QR codes shared directly by the founder.
              </p>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={200}>
            <div className="policy-section">
              <div className="policy-section-header">
                <MapPin size={22} className="policy-icon" />
                <h2>4. Tracking & Communication</h2>
              </div>
              <p>
                Following courier handover, parcel receipt and tracking details will be shared directly with the customer on WhatsApp (+91 {BUSINESS_DETAILS.phone}).
              </p>
            </div>
          </AnimatedContent>

          {/* Contact Assistance CTA */}
          <div className="policy-contact-box">
            <h3>Have Questions About Your Delivery?</h3>
            <p>Chat directly with founder R. A. Aruna on WhatsApp for delivery estimates to your PIN code.</p>
            <Magnet strength={12}>
              <a
                href={buildWhatsAppUrl("Hello R. A. Aruna, I have a question regarding shipping and delivery charges.")}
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
