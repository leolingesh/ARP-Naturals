import {usePreferences} from '../context/preferences';
import StoreGuide from '../components/StoreGuide';

export default function PrivacyPolicy() {
  const {t}=usePreferences();
  return <StoreGuide title={t("Privacy & data","தனியுரிமையும் தரவுகளும்")}>
    <section className="policy-section">
      <h2>{t("Ordering on WhatsApp", "வாட்ஸ்அப்பில் ஆர்டர் செய்வது")}</h2>
      <p>{t("No account is needed. Name, mobile number, address and PIN code are included in the bill and PDF. This site does not save these details to a customer database. Opening a prefilled WhatsApp link shares the draft with WhatsApp and may leave it in browser history.","கணக்கு தேவையில்லை. பெயர், கைப்பேசி எண், முகவரி, அஞ்சல் குறியீடு பில்லிலும் PDF கோப்பிலும் இருக்கும். இத்தளம் இவற்றை வாடிக்கையாளர் தரவுத்தளத்தில் சேமிப்பதில்லை. வாட்ஸ்அப் இணைப்பைத் திறந்தால் செய்தி வரைவு வாட்ஸ்அப்புடன் பகிரப்படும். அது உலாவி வரலாற்றிலும் இருக்கலாம்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Who can see your information","உங்கள் தகவல்களை யார் பார்க்கலாம்?")}</h2>
      <p>{t("You choose when to tap Send. The shop can see your WhatsApp number and uses your delivery details to arrange shipping.", "நீங்கள் அனுப்பிய பிறகு கடைக்கு உங்கள் வாட்ஸ்அப் எண் தெரியும். முகவரி பார்சல் அனுப்பப் பயன்படும்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Reviews and payments","மதிப்புரைகளும் பணமும்")}</h2>
      <p>{t("Existing reviews are public. Payment is arranged directly with the shop. Never enter a payment PIN or OTP here or in chat.", "முந்தைய மதிப்புரைகளை அனைவரும் பார்க்கலாம். பணம் செலுத்தக் கடையை நேரடியாகத் தொடர்புகொள்ளுங்கள். ரகசிய எண்ணை இங்கோ உரையாடலிலோ பகிர வேண்டாம்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Browser storage and requests","உலாவிச் சேமிப்பும் கோரிக்கைகளும்")}</h2>
      <p>{t("Your bag, favourites and preferences are saved on this device. Supabase hosts the catalog, past orders, reviews and admin sign-in. Contact the shop for access, corrections or deletion.", "பை, விருப்பப் பட்டியல் மற்றும் அமைப்புகள் இந்தச் சாதனத்தில் சேமிக்கப்படும். சுபாபேஸில் பொருட்கள், பழைய ஆர்டர்கள், மதிப்புரைகள் மற்றும் நிர்வாக உள்நுழைவு நிர்வகிக்கப்படும். விவரங்களைப் பெற, திருத்த அல்லது நீக்கக் கடையைத் தொடர்புகொள்ளுங்கள்.")}</p>
    </section>
  </StoreGuide>;
}
