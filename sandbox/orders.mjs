import { PRODUCTS } from '../src/data/products.js';
import { deliveryDetails } from '../src/lib/delivery.js';

export function quote(cart) {
  if (!Array.isArray(cart) || !cart.length || cart.length > PRODUCTS.length)
    throw Error('Invalid cart');
  const ids = new Set();
  let grams = 0,
    subtotal = 0;
  const items = cart.map(({ id, quantity }) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (
      !product ||
      ids.has(id) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99 ||
      !(product.price > 0)
    )
      throw Error('Check product and quantity');
    ids.add(id);
    const { name, price, image, weight } = product;
    grams += Number(/^(\d+)g$/i.exec(weight)?.[1]) * quantity;
    subtotal += price * quantity;
    return { id, name, price, image, weight, quantity };
  });
  return {
    items,
    subtotal,
    estimate: grams < 1000 ? 50 : grams === 1000 ? 60 : null,
  };
}
export const labels = {
  new: 'Order placed',
  confirmed: 'Awaiting payment',
  pending: 'Payment pending',
  failed: 'Payment failed',
  paid: 'Payment verified',
  cancelled: 'Cancelled',
  refund: 'Refund requested',
  refunded: 'Refunded',
};
export function shop(clock = Date.now) {
  const orders = [],
    events = [];
  function run({ action, cart, customer, key, id, fee, attempt }) {
    const now = clock();
    if (action === 'read') return;
    let order = orders.find((o) => o.id === id);
    if (action === 'create') {
      if (!/^[a-f0-9-]{36}$/.test(key)) throw Error('Invalid checkout');
      if (orders.some((o) => o.checkoutKey === key)) return;
      const details = deliveryDetails(customer || {});
      if (details.invalid.length)
        throw Error('Check ' + details.invalid.join(', '));
      order = {
        ...quote(cart),
        customer: details.customer,
        id: 'DEMO-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
        checkoutKey: key,
        created: now,
        state: 'new',
        attempt: 0,
      };
      orders.unshift(order);
    } else {
      if (!order) throw Error('Order unavailable');
      const { state } = order;
      if (
        action === 'confirm' &&
        state === 'new' &&
        Number.isInteger(fee) &&
        fee >= 0 &&
        fee <= 5000
      ) {
        Object.assign(order, {
          fee,
          total: order.subtotal + fee,
          state: 'confirmed',
        });
      } else if (
        action === 'pay' &&
        ['confirmed', 'failed'].includes(state) &&
        attempt === order.attempt
      ) {
        order.attempt++;
        order.state = 'pending';
      } else if (
        ['success', 'failure'].includes(action) &&
        state === 'pending' &&
        attempt === order.attempt
      ) {
        order.state = action === 'success' ? 'paid' : 'failed';
        if (order.state === 'paid') order.paidAt = now;
      } else if (
        action === 'cancel' &&
        ['new', 'confirmed', 'failed', 'paid'].includes(state) &&
        now - order.created <= 48 * 3600000
      ) {
        order.cancelledAt = now;
        order.state = state === 'paid' ? 'refund' : 'cancelled';
      } else if (action === 'refund' && state === 'refund') {
        order.state = 'refunded';
        order.refundedAt = now;
      } else throw Error('Unavailable action. Refresh the order.');
    }
    events.unshift({
      id: order.id,
      state: order.state,
      time: now,
      subject: 'ARP demo · ' + labels[order.state] + ' · ' + order.id,
    });
  }
  return { orders, events, run };
}
