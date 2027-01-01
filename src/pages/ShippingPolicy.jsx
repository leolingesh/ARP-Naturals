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
      <p>{t("India-wide delivery usually takes 3–4 days depending on distance. Estimated courier fee is ₹50 below 1 kg and ₹60 at exactly 1 kg. The shop confirms the final rate for all parcels, including oils and larger orders, by packed weight and destination.","இந்தியா முழுவதும் தூரத்தைப் பொறுத்து பொதுவாக 3–4 நாட்களில் விநியோகம். 1 கிலோவுக்குக் கீழே ₹50, சரியாக 1 கிலோவுக்கு ₹60 என மதிப்பிடப்படுகிறது. எண்ணெய் மற்றும் பெரிய ஆர்டர்கள் உட்பட அனைத்துக்கும் பொதி எடை மற்றும் தூரத்தின்படி கடை கட்டணத்தை உறுதி செய்யும்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Dispatch and tracking","அனுப்புதல் மற்றும் கண்காணிப்பு")}</h2>
      <p>{t("Confirm payment with the shop on WhatsApp. Ask in the same chat for the dispatch date and tracking number. Cash on delivery is unavailable.", "பணம் வந்ததை வாட்ஸ்அப்பில் உறுதி செய்து, அனுப்பும் தேதியையும் கண்காணிப்பு எண்ணையும் கேளுங்கள். பொருள் வரும்போது பணம் செலுத்தும் வசதி இல்லை.")}</p>
    </section>
  </StoreGuide>;
}
