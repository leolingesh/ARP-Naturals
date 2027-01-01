export function estimate(items) {
  if (!items.length) return null;
  let grams = 0;
  for (const { weight, quantity } of items) {
    const match = /^(\d+)\s*g$/i.exec(weight);
    if (
      !match ||
      !Number(match[1]) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    )
      return null;
    grams += Number(match[1]) * quantity;
  }
  return grams < 1000 ? 50 : grams === 1000 ? 60 : null;
}
