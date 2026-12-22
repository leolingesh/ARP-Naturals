import {usePreferences} from '../context/preferences';
import StoreGuide from '../components/StoreGuide';

export default function PrivacyPolicy() {
  const {t}=usePreferences();
  return <StoreGuide title={t("Privacy & data","தனியுரிமையும் தரவுகளும்")}>
    <section className="policy-section">
      <h2>{t("Ordering on WhatsApp", "வாட்ஸ்அப்பில் ஆர்டர் செய்வது")}</h2>
      <p>{t("Your name, phone, address and PIN code appear in the bill image and PDF. Your device creates these files locally. Copying places a bill image on your clipboard. Check the recipient and clear your clipboard and downloads on shared devices.","பெயர், கைப்பேசி எண், முகவரி, அஞ்சல் குறியீடு ஆகியவை உங்கள் சாதனத்தில் உருவாகும் பில் படத்திலும் PDF கோப்பிலும் இருக்கும். நகலெடுத்த பில் படம் கிளிப்போர்டில் இருக்கும். பொதுச் சாதனத்தில் கிளிப்போர்டையும் அழிக்கவும். பொதுச் சாதனத்தில் பதிவிறக்கிய கோப்புகளை நீக்கவும்.")}</p>
    </section>
    <section className="policy-section">
      <p>{t("When you confirm a sent bill, we save your name, mobile number, address and PIN code in Supabase with the order. Verified shop administrators can view these details and download a PDF for billing and delivery. Removing a bill from this browser does not delete the shop record. Contact the shop to request correction or deletion.","பில்லை அனுப்பியதாக உறுதிப்படுத்தும்போது பெயர், கைப்பேசி எண், முகவரி, அஞ்சல் குறியீடு சுபாபேஸில் ஆர்டருடன் சேமிக்கப்படும். சரிபார்க்கப்பட்ட கடை நிர்வாகிகள் விநியோகத்திற்காக விவரங்களைப் பார்க்கவும் பில்லைப் பதிவிறக்கவும் முடியும். உலாவியில் நீக்கினாலும் கடையின் பதிவு இருக்கும். திருத்தவோ நீக்கவோ கடையைத் தொடர்புகொள்ளுங்கள்.")}</p>
      <h2>{t("Who can see your information","உங்கள் தகவல்களை யார் பார்க்கலாம்?")}</h2>
      <p>{t("You choose when to tap Send. The shop can see your WhatsApp number and uses your delivery details to arrange shipping.", "நீங்கள் அனுப்பிய பிறகு கடைக்கு உங்கள் வாட்ஸ்அப் எண் தெரியும். முகவரி பார்சல் அனுப்பப் பயன்படும்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Reviews and payments","மதிப்புரைகளும் பணமும்")}</h2>
      <p>{t("Existing reviews are public. Payment is arranged directly with the shop. Never enter a payment PIN or OTP here or in chat.", "முந்தைய மதிப்புரைகளை அனைவரும் பார்க்கலாம். பணம் செலுத்தக் கடையை நேரடியாகத் தொடர்புகொள்ளுங்கள். ரகசிய எண்ணை இங்கோ உரையாடலிலோ பகிர வேண்டாம்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Browser storage and requests","உலாவிச் சேமிப்பும் கோரிக்கைகளும்")}</h2>
      <p>{t("This browser saves your bag, favourites, preferences and bill history (reference, date, products, prices, quantities and whether you marked a bill sent). My Orders excludes delivery details. Anyone using the same browser can see these bills. Remove them on shared devices. For order tracking, Supabase stores the bill number, items, prices, delivery fee and status. This browser holds a private lookup key. An IP hash helps limit spam and is cleared on later submissions after 24 hours. Supabase hosts the catalog, past orders, reviews and admin sign-in. Contact the shop for access, corrections or deletion.", "பை, விருப்பங்கள், அமைப்புகள், பில் எண், தேதி, பொருட்கள், விலை, எண்ணிக்கை, அனுப்பியதாகக் குறித்த நிலை ஆகியவை இந்த உலாவியில் சேமிக்கப்படும். முகவரியும் தொலைபேசி எண்ணும் ஆர்டர் வரலாற்றில் சேமிக்கப்படாது. பகிர்ந்து பயன்படுத்தும் சாதனத்தில் மற்றவர்களும் பில்களைப் பார்க்கலாம். பயன்படுத்தியதும் நீக்கவும். ஆர்டர் எண், பொருட்கள், விலை, விநியோகக் கட்டணம், நிலை ஆகியவை சுபாபேஸில் சேமிக்கப்படும். தனிப்பட்ட சாவி இந்த உலாவியில் இருக்கும். தவறான பயன்பாட்டைத் தடுக்க இணைய முகவரியின் ஹாஷ் 24 மணி நேரத்திற்குப் பிறகு அடுத்த பதிவில் நீக்கப்படும். சுபாபேஸில் பொருட்கள், பழைய ஆர்டர்கள், மதிப்புரைகள் மற்றும் நிர்வாக உள்நுழைவு நிர்வகிக்கப்படும். விவரங்களைப் பெற, திருத்த அல்லது நீக்கக் கடையைத் தொடர்புகொள்ளுங்கள்.")}</p>
    </section>
  </StoreGuide>;
}
