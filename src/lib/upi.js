// Public payment details from the shop's Google Pay QR.
export const merchant = 'alagumalaiaruna05@okicici';
export const payee = 'Alagu Malai';

export function paymentLink(orderId, amount) {
  const params = new URLSearchParams({
    pa: merchant, pn: payee, tn: 'ARP-' + orderId, am: amount, cu: 'INR'
  });
  return 'upi://pay?' + params.toString().replaceAll('+', '%20');
}
