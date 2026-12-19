import StoreGuide from '../components/StoreGuide';

export default function ShippingPolicy() {
  return <StoreGuide title="Shipping &amp; delivery">
    <section className="policy-section">
      <h2>Before you pay</h2>
      <p>Sign in, check your bag and save your order. Your bill appears in My orders. Open WhatsApp from the receipt and tap Send to discuss delivery with the shop.</p>
    </section>
    <section className="policy-section">
      <h2>Courier charge</h2>
      <p>The estimate is ₹50–₹60 per kg. Packaging and destination can affect the final charge. The shop weighs the parcel and adds the charge to your bill. Wait for the confirmed total in My orders.</p>
    </section>
    <section className="policy-section">
      <h2>Dispatch and tracking</h2>
      <p>Pay by UPI after checking the recipient and total with the shop. Cash on delivery is unavailable. The shop checks the bank credit before dispatch. Ask for an estimated arrival date for your PIN code. Look for the courier and tracking ID in My orders after dispatch.</p>
    </section>
  </StoreGuide>;
}
