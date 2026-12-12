import {useState} from 'react';
import {usePreferences} from '../context/preferences';

function weightInGrams(items) {
  let grams = 0;
  for (const item of items) {
    const match = String(item.weight).trim().match(/^(\d+(?:\.\d+)?)\s*(kg|g|gm|gms|grams?)$/i);
    if (!match || Number(match[1]) <= 0) return null;
    const multiplier = match[2].toLowerCase() === 'kg' ? 1000 : 1;
    grams += Number(match[1]) * multiplier * item.quantity;
  }
  return Math.round(grams);
}

function range(grams) {
  const low = Math.floor(grams * 50 / 1000);
  const high = Math.ceil(grams * 60 / 1000);
  return '₹' + low + '–₹' + high;
}

export default function DeliveryEstimate({items, admin=false}) {
  const {t}=usePreferences();
  const [packed,setPacked]=useState('');
  const grams=weightInGrams(items);
  return <div className="delivery-estimate">
    <strong>{t('Delivery estimate','தோராயமான விநியோகக் கட்டணம்')} · {t('₹50–₹60/kg','கிலோவுக்கு ₹50–₹60')}</strong>
    {grams>0 && <p>{t('Product weight','பொருட்களின் எடை')} {grams} g · {range(grams)}</p>}
    {admin ? <label>Weighed parcel (g)
      <input type="number" inputMode="numeric" min="1" value={packed} onChange={e=>setPacked(e.target.value)} placeholder="Including packaging"/>
      {Number(packed)>0 && <output>Suggested charge {range(Number(packed))}</output>}
    </label> : <p>{t('The shop confirms the exact charge after weighing the packed parcel.','பார்சலை எடை பார்த்த பிறகு கடை இறுதிக் கட்டணத்தை உறுதி செய்யும்.')}</p>}
  </div>;
}
