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
      <p>{t("Saving an order reserves stock. Check the receipt in My orders before submitting another order. The product subtotal excludes delivery until the shop confirms the charge.","சேமித்தவுடன் பொருட்கள் உங்களுக்காக ஒதுக்கப்படும். மீண்டும் ஆர்டர் செய்யும் முன் ‘என் ஆர்டர்கள்’ பகுதியில் ரசீதைப் பாருங்கள். கடை உறுதிப்படுத்தும் வரை பொருட்களின் மொத்தத்தில் விநியோகக் கட்டணம் சேராது.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Payment and support","பணம் மற்றும் உதவி")}</h2>
      <p>{t("Verify the payee and total directly with the shop before paying by UPI. Pay once. If the bank debits your account but the bill still shows Pending, contact the shop with the reference before trying again. The shop checks payments manually.","UPI மூலம் செலுத்தும் முன் பெறுபவரையும் தொகையையும் கடையிடம் உறுதி செய்யுங்கள். ஒருமுறை மட்டும் செலுத்துங்கள். பணம் பிடித்தும் நிலுவையில் இருந்தால் மீண்டும் முயலும் முன் ஆர்டர் எண்ணுடன் கடையைத் தொடர்புகொள்ளுங்கள். கடை நேரடியாகச் சரிபார்க்கும்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Changes and delivery","மாற்றங்களும் விநியோகமும்")}</h2>
      <p>{t("Check the delivery and cancellation guides before ordering. For changes to a saved order, contact the shop with your order reference.","ஆர்டர் செய்யும் முன் விநியோகம், ரத்து விதிகளைப் படியுங்கள். மாற்றங்களுக்கு ஆர்டர் எண்ணுடன் கடையைத் தொடர்புகொள்ளுங்கள்.")}</p>
    </section>
  </StoreGuide>;
}
