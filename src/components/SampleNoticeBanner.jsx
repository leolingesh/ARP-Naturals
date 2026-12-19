import {usePreferences} from '../context/preferences';
import { useState } from 'react';
import { Info, X } from 'lucide-react';


export default function SampleNoticeBanner() {
  const {t}=usePreferences();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="sample-banner" role="region" aria-label={t("Ordering information","ஆர்டர் தகவல்")}>
      <div className="sample-banner-container">
        <div className="sample-banner-content">
          <Info size={15} className="sample-banner-icon" />
          <span>
            {t('Courier charge confirmed before payment','பணம் செலுத்தும் முன் விநியோகக் கட்டணம் உறுதி செய்யப்படும்')}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="sample-banner-close"
          aria-label={t("Dismiss ordering information","தகவலை மூடு")}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
