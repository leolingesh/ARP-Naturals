import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, AlertCircle, ArrowLeft, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { BUSINESS_DETAILS } from '../data/business';

export default function AdminLogin() {
  const { user, signIn, isConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const redirectPath = location.state?.from?.pathname || '/admin';

  // If already logged in, redirect straight to admin dashboard
  useEffect(() => {
    if (user) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your administrator email and password.');
      return;
    }

    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      setErrorMessage(error.message || 'Invalid administrator login credentials.');
    } else {
      navigate(redirectPath, { replace: true });
    }
  };

  return (
    <div className="admin-login-page">
      <div className="section-container">
        <div className="admin-login-card">
          {/* Header */}
          <div className="admin-card-header">
            <Link to="/" className="admin-back-link">
              <ArrowLeft size={16} />
              <span>Back to Store</span>
            </Link>
            <div className="admin-logo-badge">
              <img
                src={BUSINESS_DETAILS.logoEmblem || '/images/brand/logo_emblem.png'}
                alt="ARP Naturals Emblem"
                className="admin-emblem"
              />
            </div>
            <h1 className="admin-title">Administrator Portal</h1>
            <p className="admin-subtitle">
              Secure authentication for ARP Naturals operations &amp; development.
            </p>
          </div>

          {/* Configuration Warning if Supabase is not yet connected */}
          {!isConfigured && (
            <div className="admin-config-alert">
              <AlertCircle size={20} className="alert-icon" />
              <div>
                <strong>Supabase Configuration Required</strong>
                <p>
                  Supabase environment variables are not detected. Add your <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> to activate live authentication.
                </p>
              </div>
            </div>
          )}

          {/* Error Message Banner */}
          {errorMessage && (
            <div className="admin-error-banner" role="alert">
              <AlertCircle size={18} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="admin-form" noValidate>
            <div className="form-group">
              <label htmlFor="admin-email" className="form-label">
                Administrator Email <span className="req">*</span>
              </label>
              <div className="input-with-icon">
                <Mail size={18} className="field-icon" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@arpnaturals.com"
                  autoComplete="email"
                  required
                  className="form-input"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="admin-password" className="form-label">
                Password <span className="req">*</span>
              </label>
              <div className="input-with-icon">
                <Lock size={18} className="field-icon" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  required
                  className="form-input"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="toggle-password-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary admin-submit-btn"
            >
              {loading ? (
                <>
                  <Sparkles size={16} className="animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <KeyRound size={16} />
                  <span>Sign In as Admin</span>
                </>
              )}
            </button>
          </form>

          {/* Security Notice */}
          <div className="admin-security-footer">
            <div className="security-point">
              <ShieldCheck size={14} />
              <span>Protected by Supabase Auth SSL &amp; Row-Level Security</span>
            </div>
            <p className="security-subtext">
              Authorized personnel only. Public account creation is disabled. Single shared administrator credential for ARP Naturals owner &amp; PIXELFORGE developer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
