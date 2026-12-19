import StoreGuide from '../components/StoreGuide';

export default function RefundPolicy() {
  return <StoreGuide title="Cancellations &amp; refunds">
    <section className="policy-section">
      <h2>Cancel a new order</h2>
      <p>Open My orders and select Cancel order while the order is new, unpaid and awaiting a delivery quote. If the button is unavailable, contact the shop promptly with your order reference.</p>
    </section>
    <section className="policy-section">
      <h2>Wrong, damaged or missing items</h2>
      <p>Keep the packaging and contact the shop with the order reference and details of the issue. Photos of the parcel and affected products can help. Check with the shop before returning a personal care item.</p>
    </section>
    <section className="policy-section">
      <h2>Refunds and replacements</h2>
      <p>Ask the shop to confirm available options, eligibility, timing and any return costs before sending items back. Cancelling an order does not transfer funds. For a paid order, confirm the refund with the shop and check your bank statement. Never share a UPI PIN or OTP.</p>
    </section>
  </StoreGuide>;
}
