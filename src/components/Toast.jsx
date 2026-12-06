import { CheckCircle2, X } from 'lucide-react';
import { useCart } from '../context/useCart';

export default function Toast() {
  const { toast, hideToast } = useCart();

  if (!toast.visible) return null;

  return (
    <div className="toast-notification" role="status" aria-live="polite">
      <div className="toast-content">
        <CheckCircle2 size={18} className="toast-icon" />
        <span className="toast-text">{toast.message}</span>
      </div>
      <button
        type="button"
        onClick={hideToast}
        className="toast-close"
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  );
}
