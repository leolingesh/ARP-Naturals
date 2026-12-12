export function receipt(order) {
  return {
    orderRef: 'ARP-' + order.id,
    orderDate: new Date(order.created_at).toLocaleString('en-IN'),
    customer: order.customer, items: order.items, subtotal: Number(order.subtotal),
    delivery: order.delivery_charge, payment: order.payment_status || 'Pending',
    status: order.status, courier: order.courier, tracking: order.tracking_id
  };
}
