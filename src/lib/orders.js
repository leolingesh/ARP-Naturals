export function receipt(order) {
  return {
    orderRef: 'ARP-' + order.id,
    orderDate: new Date(order.created_at).toLocaleString('en-IN'),
    customer: order.customer, items: order.items, subtotal: Number(order.subtotal)
  };
}
