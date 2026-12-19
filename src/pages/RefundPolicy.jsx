import {usePreferences} from '../context/preferences';
import StoreGuide from '../components/StoreGuide';

export default function RefundPolicy() {
  const {t}=usePreferences();
  return <StoreGuide title={t("Cancellations & refunds","ரத்தும் பணத்தைத் திரும்பப் பெறுதலும்")}>
    <section className="policy-section">
      <h2>{t("Cancel a new order","புதிய ஆர்டரை ரத்து செய்ய")}</h2>
      <p>{t("Open My orders and select Cancel order while the order is new, unpaid and awaiting a delivery quote. If the button is unavailable, contact the shop promptly with your order reference.","ஆர்டர் புதியதாகவும் பணம் செலுத்தாமலும் விநியோகக் கட்டணம் இன்னும் சேர்க்கப்படாமலும் இருந்தால் ‘என் ஆர்டர்கள்’ பகுதியில் ‘ஆர்டரை ரத்து செய்’ என்பதைத் தேர்வு செய்யுங்கள். அந்த வசதி இல்லாவிட்டால் ஆர்டர் எண்ணுடன் உடனே கடையைத் தொடர்புகொள்ளுங்கள்.")}</p>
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
