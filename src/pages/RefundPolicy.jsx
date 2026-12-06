import { Link } from 'react-router-dom';
import { RotateCcw, AlertTriangle, ShieldCheck, CheckCircle2, ArrowLeft, MessageCircle } from 'lucide-react';
import { BUSINESS_DETAILS } from '../data/business';
import { buildWhatsAppUrl } from '../config/whatsapp.js';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Magnet from '../components/reactbits/Magnet';

export default function RefundPolicy() {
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
              This returns draft outlines general consumer standards for personal care items. Specific return timelines, cancellation cutoffs, and damage replacement policies must be formally confirmed by Mrs. R. A. Aruna prior to commercial launch.
            </p>
          </div>
        </div>

        <div className="policy-header-block">
          <ShinyText text="Customer Care & Assurance" className="section-kicker" speed={4.5} />
          <BlurText text="Returns & Refund Policy (Draft)" delay={30} className="policy-page-title" />
          <p className="policy-page-subtitle">
            Our handmade soaps and botanical oils are personal hygiene and skincare products formulated with pure native herbs and cold-pressed oils.
          </p>
        </div>

        <div className="policy-content-card">
          <AnimatedContent distance={20} delay={50}>
            <div className="policy-section">
              <div className="policy-section-header">
                <RotateCcw size={22} className="policy-icon" />
                <h2>1. Hygiene & Personal Care Exemption</h2>
              </div>
              <p>
                Due to the personal hygiene nature of handmade soaps and topical herbal hair oils, <strong>products once dispatched, delivered, or unsealed cannot be returned or exchanged for general reasons</strong>. This ensures safety and hygiene for all customers.
              </p>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={100}>
            <div className="policy-section">
              <div className="policy-section-header">
                <AlertTriangle size={22} className="policy-icon" />
                <h2>2. Transit Damage Reporting [Owner Confirmation Required]</h2>
              </div>
              <p>
                If your parcel arrives visibly damaged or crushed by courier handling:
              </p>
              <ul>
                <li>Please notify R. A. Aruna within <strong>24 to 48 hours of delivery</strong> via WhatsApp at +91 {BUSINESS_DETAILS.phone} <em>[Window Pending Owner Confirmation]</em>.</li>
                <li>Share clear unboxing photos/video displaying the outer shipping label and the damaged items.</li>
                <li>Upon mutual review, replacement or resolution will be arranged directly.</li>
              </ul>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={150}>
            <div className="policy-section">
              <div className="policy-section-header">
                <ShieldCheck size={22} className="policy-icon" />
                <h2>3. Order Cancellations</h2>
              </div>
              <p>
                Orders may be cancelled without charge <strong>prior to payment and prior to parcel dispatch</strong>. Once payment is verified and a courier tracking ID is generated, cancellations cannot be processed.
              </p>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={20} delay={200}>
            <div className="policy-section">
              <div className="policy-section-header">
                <CheckCircle2 size={22} className="policy-icon" />
                <h2>4. Refund Method [Owner Confirmation Required]</h2>
              </div>
              <p>
                Where a refund is mutually agreed upon with the owner (e.g. for verified transit damage or out-of-stock items), funds are returned via the original UPI source channel.
              </p>
            </div>
          </AnimatedContent>

          <div className="policy-contact-box">
            <h3>Need Assistance With An Order?</h3>
            <p>R. A. Aruna is always available to assist with any product questions or parcel concerns.</p>
            <Magnet strength={12}>
              <a
                href={buildWhatsAppUrl("Hello R. A. Aruna, I have a question regarding my order and return policy.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={18} />
                <span>Contact R. A. Aruna (+91 {BUSINESS_DETAILS.phone})</span>
              </a>
            </Magnet>
          </div>
        </div>
      </div>
    </div>
  );
}
