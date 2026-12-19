import {usePreferences} from '../context/preferences';
import StoreGuide from '../components/StoreGuide';

export default function ShippingPolicy() {
  const {t}=usePreferences();
  return <StoreGuide title={t("Shipping & delivery","பார்சல் மற்றும் விநியோகம்")}>
    <section className="policy-section">
      <h2>{t("Before you pay","பணம் செலுத்தும் முன்")}</h2>
      <p>{t("Sign in, check your bag and save your order. Your bill appears in My orders. Open WhatsApp from the receipt and tap Send to discuss delivery with the shop.","உள்நுழைந்து பையைச் சரிபார்த்து ஆர்டரைச் சேமியுங்கள். ‘என் ஆர்டர்கள்’ பகுதியில் ரசீது கிடைக்கும். அதிலிருந்து வாட்ஸ்அப்பைத் திறந்து அனுப்பு பொத்தானை அழுத்தி விநியோகம் குறித்துப் பேசுங்கள்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Courier charge","விநியோகக் கட்டணம்")}</h2>
      <p>{t("The estimate is ₹50–₹60 per kg. Packaging and destination can affect the final charge. The shop weighs the parcel and adds the charge to your bill. Wait for the confirmed total in My orders.","தோராயமாக கிலோவுக்கு ₹50–₹60. பொதி மற்றும் ஊரைப் பொறுத்து கட்டணம் மாறலாம். கடை பார்சலை எடை பார்த்து ரசீதில் சேர்க்கும். ‘என் ஆர்டர்கள்’ பகுதியில் இறுதித் தொகை வரும் வரை காத்திருங்கள்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Dispatch and tracking","அனுப்புதல் மற்றும் கண்காணிப்பு")}</h2>
      <p>{t("Pay by UPI after checking the recipient and total with the shop. Cash on delivery is unavailable. The shop checks the bank credit before dispatch. Ask for an estimated arrival date for your PIN code. Look for the courier and tracking ID in My orders after dispatch.","பெறுபவரையும் மொத்தத்தையும் கடையிடம் உறுதி செய்து UPI மூலம் செலுத்துங்கள். பொருளைப் பெறும்போது பணம் செலுத்த முடியாது. வங்கியில் பணம் வந்ததும் கடை அனுப்பும். உங்கள் அஞ்சல் குறியீட்டிற்கான வருகை நாளைக் கேளுங்கள். அனுப்பிய பின் ‘என் ஆர்டர்கள்’ பகுதியில் கூரியர் பெயரையும் கண்காணிப்பு எண்ணையும் பாருங்கள்.")}</p>
    </section>
  </StoreGuide>;
}
