import {usePreferences} from '../context/preferences';
import StoreGuide from '../components/StoreGuide';

export default function ShippingPolicy() {
  const {t}=usePreferences();
  return <StoreGuide title={t("Shipping & delivery","பார்சல் மற்றும் விநியோகம்")}>
    <section className="policy-section">
      <h2>{t("Before you pay","பணம் செலுத்தும் முன்")}</h2>
      <p>{t("Enter delivery details from your bag. Check the address and items on your bill, then send it to the shop on WhatsApp.","பையிலிருந்து டெலிவரி விவரங்களை உள்ளிடுங்கள். பில்லில் முகவரியையும் பொருட்களையும் சரிபார்த்து வாட்ஸ்அப்பில் கடைக்கு அனுப்புங்கள்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Courier charge","விநியோகக் கட்டணம்")}</h2>
      <p>{t("Delivery is estimated at ₹50–₹60 per kg. The shop confirms the charge based on packed weight and destination.", "விநியோகக் கட்டணம் கிலோவுக்கு சுமார் ₹50–₹60. பார்சல் எடைக்கும் ஊருக்கும் ஏற்ப கடை கட்டணத்தை உறுதி செய்யும்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Dispatch and tracking","அனுப்புதல் மற்றும் கண்காணிப்பு")}</h2>
      <p>{t("Confirm payment with the shop on WhatsApp. Ask in the same chat for the dispatch date and tracking number. Cash on delivery is unavailable.", "பணம் வந்ததை வாட்ஸ்அப்பில் உறுதி செய்து, அனுப்பும் தேதியையும் கண்காணிப்பு எண்ணையும் கேளுங்கள். பொருள் வரும்போது பணம் செலுத்தும் வசதி இல்லை.")}</p>
    </section>
  </StoreGuide>;
}
