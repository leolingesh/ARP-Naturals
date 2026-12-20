import {usePreferences} from '../context/preferences';
import StoreGuide from '../components/StoreGuide';

export default function TermsConditions() {
  const {t}=usePreferences();
  return <StoreGuide title={t("Ordering terms","ஆர்டர் விதிமுறைகள்")}>
    <section className="policy-section">
      <h2>{t("Products and prices","பொருட்களும் விலையும்")}</h2>
      <p>{t("Check the pack size, price and quantity before ordering. Handmade products may vary in shade and shape. Illustrations are used where a product photo is unavailable. Contact the shop separately for custom soaps, priced at an extra ₹10 per bar.","அளவு, விலை, எண்ணிக்கையைச் சரிபாருங்கள். கைவினைப் பொருட்களின் நிறமும் வடிவமும் மாறலாம். படம் இல்லாத இடங்களில் விளக்கப் படம் இடம்பெறலாம். தனிப்பயன் சோப்புக்கு கடையைத் தொடர்புகொள்ளுங்கள். ஒன்றுக்கு ₹10 கூடுதல்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Order confirmation","ஆர்டர் உறுதி")}</h2>
      <p>{t("Sending your list is a request. Stock and the final price including delivery are confirmed by the shop on WhatsApp.", "பட்டியலை அனுப்புவது ஆர்டர் கோரிக்கை மட்டுமே. இருப்பையும் விநியோகம் உட்பட இறுதி விலையையும் கடை வாட்ஸ்அப்பில் உறுதி செய்யும்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Payment and support","பணம் மற்றும் உதவி")}</h2>
      <p>{t("Check the recipient and amount with the shop before paying. If money was debited, contact the shop before paying again. Never share a PIN or OTP.", "பெறுநரையும் தொகையையும் உறுதி செய்து பணம் செலுத்துங்கள். பணம் பிடித்திருந்தால் மீண்டும் செலுத்தும் முன் கடையைத் தொடர்புகொள்ளுங்கள். ரகசிய எண்ணைப் பகிர வேண்டாம்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Changes and delivery","மாற்றங்களும் விநியோகமும்")}</h2>
      <p>{t("Request changes in the same WhatsApp chat. Check the shipping and cancellation policies before ordering.", "மாற்றங்களுக்கு அதே வாட்ஸ்அப் உரையாடலில் தெரிவிக்கவும். ஆர்டர் செய்யும் முன் விநியோக மற்றும் ரத்து விதிகளைப் படிக்கவும்.")}</p>
    </section>
  </StoreGuide>;
}
