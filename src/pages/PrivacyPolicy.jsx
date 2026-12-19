import StoreGuide from '../components/StoreGuide';

export default function PrivacyPolicy() {
  return <StoreGuide title="Privacy &amp; data">
    <section className="policy-section">
      <h2>Account and delivery details</h2>
      <p>The store uses Supabase for sign-in, products, orders and reviews. Your account email identifies your account. Your bill includes your name, phone, delivery address, optional contact email and purchased items. You can choose to save an address for future orders.</p>
    </section>
    <section className="policy-section">
      <h2>Who can see your information</h2>
      <p>You and authorized store administrators can view your orders. The shop uses delivery details to arrange courier service. WhatsApp opens a draft with your order reference and bill details. You decide whether to send it. Your WhatsApp profile and number may be visible to the recipient.</p>
    </section>
    <section className="policy-section">
      <h2>Reviews and payments</h2>
      <p>Ratings, comments and review dates are public. Keep personal information out of reviews. Your UPI app handles payment. The shop records payment status and delivery charges. This site does not ask for your UPI PIN.</p>
    </section>
    <section className="policy-section">
      <h2>Browser storage and requests</h2>
      <p>This browser stores sign-in sessions, bag contents, saved items and preferences. The checkout tab also stores draft details and a receipt. Sign out on shared devices. Contact the shop to request access, corrections or deletion of your information.</p>
    </section>
  </StoreGuide>;
}
