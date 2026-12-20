export const originalOrigin = "https://arp-naturals.vercel.app";
export const origin = import.meta.env?.VITE_STORE_HOST === "arpnaturals.online"
  ? "https://arpnaturals.online" : originalOrigin;
export const pages = {
  '/': 'Handmade soaps and herbal hair oil',
  '/shop': 'Shop and rate chart',
  '/gallery': 'Product gallery',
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
