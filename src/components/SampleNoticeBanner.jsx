import { useState } from 'react';
import { Info, X } from 'lucide-react';


export default function SampleNoticeBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="sample-banner" role="region" aria-label="Ordering information">
      <div className="sample-banner-container">
        <div className="sample-banner-content">
          <Info size={15} className="sample-banner-icon" />
          <span>
            Order on WhatsApp · Courier charge confirmed before payment
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="sample-banner-close"
          aria-label="Dismiss ordering information"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
