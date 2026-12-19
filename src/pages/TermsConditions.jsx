import StoreGuide from '../components/StoreGuide';

export default function TermsConditions() {
  return <StoreGuide title="Ordering terms">
    <section className="policy-section">
      <h2>Products and prices</h2>
      <p>Check the pack size, price and quantity before ordering. Handmade products may vary in shade and shape. Illustrations are used where a product photo is unavailable. Contact the shop separately for custom soaps, priced at an extra ₹10 per bar.</p>
    </section>
    <section className="policy-section">
      <h2>Order confirmation</h2>
      <p>Saving an order reserves stock. Check the receipt in My orders before submitting another order. The product subtotal excludes delivery until the shop confirms the charge.</p>
    </section>
    <section className="policy-section">
      <h2>Payment and support</h2>
      <p>Verify the payee and total directly with the shop before paying by UPI. Pay once. If the bank debits your account but the bill still shows Pending, contact the shop with the reference before trying again. The shop checks payments manually.</p>
    </section>
    <section className="policy-section">
      <h2>Changes and delivery</h2>
      <p>Check the delivery and cancellation guides before ordering. For changes to a saved order, contact the shop with your order reference.</p>
    </section>
  </StoreGuide>;
}
