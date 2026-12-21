// Cart line IDs distinguish re-added products from the same product on an older bill.
// Old bills and old carts both omit lineId, so a pre-upgrade pair still matches.
export function remainingCart(cart, ordered, newId = () => crypto.randomUUID()) {
  const byId = new Map(ordered.map(item => [item.id,item]));
  return cart.flatMap(item => {
    const line = byId.get(item.id);
    if (!line || item.lineId !== line.lineId) return [item];
    const quantity = Number(item.quantity) - line.quantity;
    return quantity > 0 ? [{...item, quantity, lineId:newId()}] : [];
  });
}
