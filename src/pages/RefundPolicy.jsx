import {usePreferences} from '../context/preferences';
import StoreGuide from '../components/StoreGuide';

export default function RefundPolicy() {
  const {t}=usePreferences();
  return <StoreGuide title={t("Cancellations & refunds","ரத்தும் பணத்தைத் திரும்பப் பெறுதலும்")}>
    <section className="policy-section">
      <h2>{t("Cancel a new order","புதிய ஆர்டரை ரத்து செய்ய")}</h2>
      <p>{t("To request cancellation, reply to your order in WhatsApp within 48 hours of placing it. The shop aims to process approved refunds within 3 days. Bank credit may take longer. Wait for confirmation from the shop.", "ரத்து செய்ய ஆர்டர் செய்த 48 மணி நேரத்திற்குள் வாட்ஸ்அப்பில் உங்கள் ஆர்டருக்குப் பதில் அனுப்புங்கள். கடையின் உறுதிக்குக் காத்திருங்கள். ஒப்புதல் பெற்ற பிறகு 3 நாட்களுக்குள் தொகையைத் திருப்பி அனுப்புவதே இலக்கு. வங்கியில் வரவு வைக்க கூடுதல் நேரம் ஆகலாம்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Wrong, damaged or missing items","தவறான, சேதமான அல்லது விடுபட்ட பொருட்கள்")}</h2>
      <p>{t("Keep the packaging and contact the shop with the order reference and details of the issue. Photos of the parcel and affected products can help. Check with the shop before returning a personal care item.","பொதியைப் பாதுகாத்து ஆர்டர் எண்ணுடன் சிக்கலைக் கடைக்குத் தெரிவியுங்கள். பார்சல் மற்றும் பொருட்களின் படங்கள் உதவும். திருப்பி அனுப்பும் முன் கடையிடம் கேளுங்கள்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Refunds and replacements","பணத்தைத் திரும்பப் பெறுதல் அல்லது மாற்றுதல்")}</h2>
      <p>{t("Ask the shop to confirm available options, eligibility, timing and any return costs before sending items back. Cancelling an order does not transfer funds. For a paid order, confirm the refund with the shop and check your bank statement. Never share a UPI PIN or OTP.","திருப்பி அனுப்பும் முன் வாய்ப்புகள், தகுதி, காலம், செலவை உறுதி செய்யுங்கள். ரத்து செய்தால் தானாகப் பணம் திரும்பாது. கடையிடம் உறுதி செய்து வங்கிக் கணக்கைச் சரிபாருங்கள். UPI ரகசிய எண் அல்லது OTP பகிராதீர்கள்.")}</p>
    </section>
  </StoreGuide>;
}
