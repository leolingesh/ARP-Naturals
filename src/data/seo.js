export const origin = 'https://arp-naturals.vercel.app';
export const pages = {
  '/': 'Handmade soaps and herbal hair oil',
  '/shop': 'Shop and rate chart',
  '/about': 'About',
  '/contact': 'Contact',
  '/shipping-policy': 'Shipping policy',
  '/refund-policy': 'Refund policy',
  '/privacy-policy': 'Privacy policy',
  '/terms': 'Terms',
};

export function pagePath(path) {
  const clean = path.replace(/\/+$/, '') || '/';
  return clean === '/terms-and-conditions' ? '/terms' : clean;
}
