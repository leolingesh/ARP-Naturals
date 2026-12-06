import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, Clock, Key, ArrowLeft, AlertCircle, Lock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { BUSINESS_DETAILS } from '../data/business';

export default function AdminDashboard() {
  const { user, session, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const loginTime = session?.expires_at
    ? new Date(session.expires_at * 1000).toLocaleString()
    : 'Active Session';

  return (
    <div className="admin-dashboard-page">
      <div className="section-container">
        {/* Top Bar */}
        <div className="admin-nav-bar">
          <div className="admin-brand-cluster">
            <img
              src={BUSINESS_DETAILS.logoEmblem || '/images/brand/logo_emblem.png'}
              alt="ARP Naturals Emblem"
              className="admin-mini-emblem"
            />
            <div>
              <span className="admin-badge">Authenticated Admin</span>
              <h1 className="admin-heading">ARP Natural&apos;s Administration</h1>
            </div>
          </div>

          <div className="admin-actions">
            <Link to="/" className="btn btn-secondary btn-sm">
              <ArrowLeft size={15} />
              <span>Visit Public Store</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-primary btn-sm logout-btn"
            >
              <LogOut size={15} />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Status Card */}
        <div className="admin-welcome-card">
          <div className="welcome-status-badge">
            <CheckCircle2 size={16} />
            <span>Supabase Session Active &amp; Verified</span>
          </div>

          <h2 className="welcome-title">Welcome, Authorized Administrator</h2>
          <p className="welcome-desc">
            You are securely authenticated using Supabase Auth. This portal is configured for single authorized access shared strictly between the business owner (R. A. Aruna) and the PIXELFORGE engineering team.
          </p>

          <div className="admin-meta-grid">
            <div className="meta-card">
              <div className="meta-icon"><User size={18} /></div>
              <div>
                <span className="meta-label">Admin Email</span>
                <span className="meta-val">{user?.email || 'Authenticated User'}</span>
              </div>
            </div>

            <div className="meta-card">
              <div className="meta-icon"><Key size={18} /></div>
              <div>
                <span className="meta-label">Supabase User ID</span>
                <span className="meta-val meta-mono">{user?.id || 'Active Session Token'}</span>
              </div>
            </div>

            <div className="meta-card">
              <div className="meta-icon"><Clock size={18} /></div>
              <div>
                <span className="meta-label">Session Expires</span>
                <span className="meta-val">{loginTime}</span>
              </div>
            </div>
          </div>
        </div>

        {/* REALITY DISCLOSURE: ORDER MANAGEMENT ARCHITECTURE */}
        <div className="admin-reality-box">
          <div className="reality-header">
            <AlertCircle size={22} className="reality-icon" />
            <div>
              <h3>Order Management Architecture &amp; Current Reality</h3>
              <span className="reality-sub">Transparent disclosure for owner and development team</span>
            </div>
          </div>

          <div className="reality-points-list">
            <div className="reality-item">
              <strong>1. No Central Database Storage Currently Active:</strong>
              <p>
                Customer orders are NOT currently written to a permanent database backend. Customer checkout runs purely in the client browser, compiling the order slip and directing the customer to WhatsApp (+91 8489750728).
              </p>
            </div>

            <div className="reality-item">
              <strong>2. Manual WhatsApp Order Processing:</strong>
              <p>
                Every order is received directly by Mrs. R. A. Aruna. Reviewing item availability, determining exact courier fees to the customer&apos;s PIN code, sharing the official UPI QR, verifying bank credit, and booking couriers are 100% manual operations.
              </p>
            </div>

            <div className="reality-item">
              <strong>3. No Automated Order Tracking or Fake Dashboards:</strong>
              <p>
                This portal does not display fabricated order statistics or simulated sales charts. Order tracking is communicated directly between R. A. Aruna and the customer on WhatsApp with the courier consignment number.
              </p>
            </div>

            <div className="reality-item">
              <strong>4. Future Database Persistence Prerequisites:</strong>
              <p>
                Before enabling backend database order storage, the client must deploy an authorized Supabase PostgreSQL schema with strict Row Level Security (RLS) policies, customer PII encryption safeguards, and automated backup compliance to protect customer privacy.
              </p>
            </div>
          </div>
        </div>

        {/* Security Controls */}
        <div className="admin-security-box">
          <div className="sec-header">
            <Lock size={18} />
            <h4>Security &amp; Account Protection</h4>
          </div>
          <p>
            Public registration is permanently disabled. Never share your master admin credentials or expose the Supabase service-role secret key in frontend code.
          </p>
        </div>
      </div>
    </div>
  );
}
