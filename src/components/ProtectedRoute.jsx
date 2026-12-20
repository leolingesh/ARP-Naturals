import {usePreferences} from '../context/preferences';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Sparkles } from 'lucide-react';

export default function ProtectedRoute({ children }) {
  const {t}=usePreferences();
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        padding: '60px 24px',
        backgroundColor: '#FAF7F2'
      }}>
        <Sparkles size={32} color="#536B50" className="animate-spin" />
        <p style={{ color: '#5F6659', fontSize: '0.95rem', fontWeight: 500 }}>
          {t("Verifying administrator credentials...","கடை அனுமதி சரிபார்க்கப்படுகிறது…")}
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (user.app_metadata?.store_role !== 'admin') return <Navigate to="/admin/login" replace />;
  return children;
}
