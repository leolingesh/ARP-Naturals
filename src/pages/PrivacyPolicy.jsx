import {usePreferences} from '../context/preferences';
import StoreGuide from '../components/StoreGuide';

export default function PrivacyPolicy() {
  const {t}=usePreferences();
  return <StoreGuide title={t("Privacy & data","தனியுரிமையும் தரவுகளும்")}>
    <section className="policy-section">
      <h2>{t("Account and delivery details","கணக்கும் விநியோக விவரங்களும்")}</h2>
      <p>{t("The store uses Supabase for sign-in, products, orders and reviews. Your account email identifies your account. Your bill includes your name, phone, delivery address, optional contact email and purchased items. You can choose to save an address for future orders.","உள்நுழைவு, பொருட்கள், ஆர்டர்கள், மதிப்புரைகளுக்கு Supabase பயன்படுத்தப்படுகிறது. மின்னஞ்சல் உங்கள் கணக்கை அடையாளப்படுத்தும். பெயர், தொலைபேசி, முகவரி, விருப்ப மின்னஞ்சல் மற்றும் பொருட்கள் ரசீதில் இடம்பெறும். அடுத்த முறைக்காக முகவரியைச் சேமிக்கலாம்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Who can see your information","உங்கள் தகவல்களை யார் பார்க்கலாம்?")}</h2>
      <p>{t("You and authorized store administrators can view your orders. The shop uses delivery details to arrange courier service. WhatsApp opens a draft with your order reference and bill details. You decide whether to send it. Your WhatsApp profile and number may be visible to the recipient.","நீங்களும் அங்கீகரிக்கப்பட்ட கடை நிர்வாகிகளும் ஆர்டர்களைப் பார்க்கலாம். விநியோகத்திற்கு உங்கள் முகவரி பயன்படும். ஆர்டர் எண் மற்றும் ரசீது விவரங்களுடன் வாட்ஸ்அப் வரைவு திறக்கும். அனுப்புவது உங்கள் விருப்பம். பெறுபவருக்கு உங்கள் எண் மற்றும் சுயவிவரம் தெரியலாம்.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Reviews and payments","மதிப்புரைகளும் பணமும்")}</h2>
      <p>{t("Ratings, comments and review dates are public. Keep personal information out of reviews. Your UPI app handles payment. The shop records payment status and delivery charges. This site does not ask for your UPI PIN.","மதிப்பீடு, கருத்து, தேதி பொதுவில் தெரியும். தனிப்பட்ட தகவல்களை எழுதாதீர்கள். பணப்பரிவர்த்தனை உங்கள் UPI செயலியில் நடக்கும். கடை பணநிலையையும் விநியோகக் கட்டணத்தையும் பதிவு செய்யும். இத்தளம் UPI ரகசிய எண்ணைக் கேட்காது.")}</p>
    </section>
    <section className="policy-section">
      <h2>{t("Browser storage and requests","உலாவிச் சேமிப்பும் கோரிக்கைகளும்")}</h2>
      <p>{t("This browser stores sign-in sessions, bag contents, saved items and preferences. The checkout tab also stores draft details and a receipt. Sign out on shared devices. Contact the shop to request access, corrections or deletion of your information.","உள்நுழைவு, பை, சேமித்த பொருட்கள் மற்றும் விருப்பங்கள் உலாவியில் சேமிக்கப்படும். ஆர்டர் பக்கத்தில் வரைவும் ரசீதும் சேமிக்கப்படும். பகிர்ந்து பயன்படுத்தும் சாதனங்களில் வெளியேறுங்கள். தகவல்களைப் பார்க்க, திருத்த அல்லது நீக்க கடையைத் தொடர்புகொள்ளுங்கள்.")}</p>
    </section>
  </StoreGuide>;
}
