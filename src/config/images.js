/**
 * ARP Natural's - Centralized Product & Brand Image Configuration
 * 
 * IMPORTANT FOR CLIENT / DEVELOPER:
 * When original client product photos are provided by Mrs. R. A. Aruna,
 * update the corresponding path in this single file. No need to rewrite page code.
 * 
 * isOriginalPhoto: true indicates genuine client photos already supplied.
 * isOriginalPhoto: false indicates temporary high-quality botanical placeholders.
 */

export const DEFAULT_FALLBACK_IMAGE = '/images/products/soap-fallback.svg';

export const BRAND_ASSETS = {
  logo: '/images/brand/logo.png',
  logoEmblem: '/images/brand/logo_emblem.png',
  logoWithTagline: '/images/brand/logo_with_tagline.png',
};

export const SITE_ASSETS = {
  heroShowcase: '/images/products/herbal-soap-oil-hero.webp',
  heroSmall: '/images/products/herbal-soap-oil-hero-small.webp',
  heroRose: '/images/products/rose-ritual.webp',
  heroHerbal: '/images/products/herbal-ritual.webp',
  aboutStory: '/images/products/double-layer-papaya-manjistha.jpg',
};

export const SPECIALTY_CREATION_IMAGES = {
  ammanPacharichi: '/images/products/amman-pacharichi-soap.jpg',
  doubleLayer: '/images/products/double-layer-papaya-manjistha.jpg',
  nationalFlag: '/images/products/national-flag-soap.jpg',
  sanguPoo: '/images/products/sangu-poo-soap.jpg',
  aloeVera: '/images/products/aloe-vera-soap.jpg',
  goldenFacial: '/images/products/golden-facial-soap.jpg',
  sampleVarieties: '/images/products/sample-soap-varieties.jpg',
  toothPowder: '/images/products/tooth-powder.jpg',
  facialOil: '/images/products/facial-oil.jpg',
  facialSerum: '/images/products/facial-serum.jpg',
  nalunguMaavuPowder: '/images/products/nalungu-maavu-powder.jpg',
};

export const PRODUCT_IMAGE_REGISTRY = {
  // --- 1. Authentic Photos Supplied by ARP Natural's ---
  'soap-specialty': {
    src: '/images/products/three-layer-soap-real.jpg',
    gallery: [
      '/images/products/three-layer-soap-real.jpg',
      '/images/products/three-layer-soap-2.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Three Layer Soap (Original Photo)',
  },
  'soap-2': {
    src: '/images/products/aavaram-poo-soap.jpg',
    isOriginalPhoto: true,
    label: 'Aavaram poo soap 100g (Original Photo)',
  },
  'soap-3': {
    src: '/images/products/amla-soap.jpg',
    isOriginalPhoto: true,
    label: 'Amla soap 100g (Original Photo)',
  },
  'soap-4': {
    src: '/images/products/athimaduram-soap.jpg',
    gallery: [
      '/images/products/athimaduram-soap.jpg',
      '/images/products/athimaduram-soap-2.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Athimaduram soap 100g (Original Photo)',
  },
  'soap-6': {
    src: '/images/products/beetroot-soap.jpg',
    isOriginalPhoto: true,
    label: 'Beetroot soap 100g (Original Photo)',
  },
  'soap-7': {
    src: '/images/products/carrot-soap.jpg',
    isOriginalPhoto: true,
    label: 'Carrot soap 100g (Original Photo)',
  },
  'soap-8': {
    src: '/images/products/charcoal-soap.webp',
    isOriginalPhoto: true,
    label: 'Charcoal soap 100g (Original Photo)',
  },
  'soap-9': {
    src: '/images/products/goat-milk-saffron-soap.jpg',
    isOriginalPhoto: true,
    label: 'Fresh Goat milk with saffron 100g (Original Photo)',
  },
  'soap-10': {
    src: '/images/products/fruit-soap.jpg',
    isOriginalPhoto: true,
    label: 'Fruit soap 100g (Original Photo)',
  },
  'soap-12': {
    src: '/images/products/green-gram-soap.jpg',
    isOriginalPhoto: true,
    label: 'Green gram soap 100g (Original Photo)',
  },
  'soap-16': {
    src: '/images/products/kuppai-meni-soap.jpg',
    gallery: [
      '/images/products/kuppai-meni-soap.jpg',
      '/images/products/kuppai-meni-soap-2.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Kuppai Meni soap 100g (Original Photo)',
  },
  'soap-17': {
    src: '/images/products/lime-soap.jpg',
    isOriginalPhoto: true,
    label: 'Lime soap 100g (Original Photo)',
  },
  'soap-18': {
    src: '/images/products/manjistha-neem-soap.webp',
    isOriginalPhoto: true,
    label: 'Manjistha soap 100g',
  },
  'soap-20': {
    src: '/images/products/mint-soap.jpg',
    isOriginalPhoto: true,
    label: 'Mint soap 100g (Original Photo)',
  },
  'soap-22': {
    src: '/images/products/multhani-metti-soap.jpg',
    isOriginalPhoto: true,
    label: 'Multhani metti soap 100g (Original Photo)',
  },
  'soap-24': {
    src: '/images/products/manjistha-neem-soap.webp',
    isOriginalPhoto: true,
    label: 'Neem soap 100g',
  },
  'soap-26': {
    src: '/images/products/papaya-soap.jpg',
    gallery: [
      '/images/products/papaya-soap.jpg',
      '/images/products/papaya-soap-2.jpg',
      '/images/products/papaya-soap-3.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Papaya soap 100g (Original Photo)',
  },
  'soap-29': {
    src: '/images/products/rose-petals-soap.jpg',
    isOriginalPhoto: true,
    label: 'Rose petals soap 100g (Original Photo)',
  },
  'soap-30': {
    src: '/images/products/red-wine-soap.jpg',
    gallery: [
      '/images/products/red-wine-soap.jpg',
      '/images/products/red-wine-soap-2.jpg',
      '/images/products/red-wine-soap-3.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Red wine soap 100g (Original Photo)',
  },
  'soap-31': {
    src: '/images/products/rice-water-soap.jpg',
    gallery: [
      '/images/products/rice-water-soap.jpg',
      '/images/products/rice-water-soap-2.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Rice water soap 100g (Original Photo)',
  },
  'soap-33': {
    src: '/images/products/shea-butter-soap.jpg',
    isOriginalPhoto: true,
    label: 'Shea butter soap 100g (Original Photo)',
  },
  'soap-34': {
    src: '/images/products/sandal-soap.jpg',
    isOriginalPhoto: true,
    label: 'Sandal wood powder soap 100g (Original Photo)',
  },
  'soap-37': {
    src: '/images/products/urad-dal-soap.jpg',
    isOriginalPhoto: true,
    label: 'Urad dal soap 100g (Original Photo)',
  },
  'soap-38': {
    src: '/images/products/vettiver-soap.jpg',
    isOriginalPhoto: true,
    label: 'Vettiver soap 100g (Original Photo)',
  },
  'oil-250': {
    src: '/images/products/hair-growth-oil-real.jpg',
    gallery: [
      '/images/products/hair-growth-oil-real.jpg',
      '/images/products/hair-growth-oil-500.jpg',
      '/images/products/hair-growth-oil-3.jpg',
      '/images/products/hair-growth-oil-4.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Herbal Hair Growth Oil 250ml (Original Photo)',
  },
  'oil-500': {
    src: '/images/products/hair-growth-oil-500.jpg',
    gallery: [
      '/images/products/hair-growth-oil-500.jpg',
      '/images/products/hair-growth-oil-real.jpg',
      '/images/products/hair-growth-oil-3.jpg',
      '/images/products/hair-growth-oil-4.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Herbal Hair Growth Oil 500ml (Original Photo)',
  },
  'oil-1000': {
    src: '/images/products/hair-growth-oil-1000.jpg',
    gallery: [
      '/images/products/hair-growth-oil-1000.jpg',
      '/images/products/hair-growth-oil-real.jpg',
      '/images/products/hair-growth-oil-3.jpg',
      '/images/products/hair-growth-oil-4.jpg',
    ],
    isOriginalPhoto: true,
    label: 'Herbal Hair Growth Oil 1000ml (Original Photo)',
  },

  'soap-1': { src: '/images/products/abc-soap.webp', isOriginalPhoto: true, label: 'ABC soap 100g' },
  'soap-5': { src: '/images/products/antibiotic-soap.webp', isOriginalPhoto: true, label: 'Antibiotic soap 100g' },
  'soap-11': { src: '/images/products/fresh-goat-milk-soap.webp', isOriginalPhoto: true, label: 'Goat milk soap 100g' },
  'soap-13': { src: '/images/products/honey-soap.webp', isOriginalPhoto: true, label: 'Honey soap 100g' },
  'soap-14': { src: '/images/products/herbal-soap.webp', isOriginalPhoto: true, label: 'Herbal soap 100g' },
  'soap-15': { src: '/images/products/hibiscus-soap.webp', isOriginalPhoto: true, label: 'Hibiscus soap 100g' },
  'soap-19': { src: '/images/products/moringa-soap.webp', isOriginalPhoto: true, label: 'Moringa soap 100g' },
  'soap-21': { src: '/images/products/mysore-dal-potato-soap.webp', isOriginalPhoto: true, label: 'Mysore dal soap 100g' },
  // Soaps awaiting photos
  'soap-23': { src: '/images/products/nalungu-maavu-soap.webp', isOriginalPhoto: true, label: 'Nalungu maavu soap 100g' },
  'soap-25': { src: '/images/products/orange-peel-powder-soap.webp', isOriginalPhoto: true, label: 'Orange peel powder soap 100g' },
  'soap-27': { src: '/images/products/mysore-dal-potato-soap.webp', isOriginalPhoto: true, label: 'Potato soap 100g' },
  'soap-28': {
    src: '/images/products/pomegranate-soap.webp',
    gallery: ['/images/products/pomegranate-soap.webp', '/images/products/pomegranate-soap-closeup.webp'],
    isOriginalPhoto: true,
    label: 'Pomegranate soap 100g',
  },
  'soap-32': { src: '/images/products/red-sandal-wood-powder-soap.webp', isOriginalPhoto: true, label: 'Red sandal wood powder soap 100g' },
  'soap-35': { src: '/images/products/thulashi-soap.webp', isOriginalPhoto: true, label: 'Thulashi soap 100g' },
  'soap-36': { src: '/images/products/tomato-soap.webp', isOriginalPhoto: true, label: 'Tomato soap 100g' },
};

/**
 * Returns the resolved image path for a product ID, with a safe fallback.
 * @param {string} productId
 * @returns {string}
 */
export function getProductImage(productId) {
  if (!productId || !PRODUCT_IMAGE_REGISTRY[productId]) {
    return DEFAULT_FALLBACK_IMAGE;
  }
  return PRODUCT_IMAGE_REGISTRY[productId].src;
}

/**
 * Returns all authentic photos available for a product ID.
 * @param {string} productId
 * @returns {string[]}
 */
export function getProductGallery(productId) {
  const entry = productId ? PRODUCT_IMAGE_REGISTRY[productId] : null;
  if (!entry) return [DEFAULT_FALLBACK_IMAGE];
  if (Array.isArray(entry.gallery) && entry.gallery.length > 0) {
    return entry.gallery;
  }
  return [entry.src || DEFAULT_FALLBACK_IMAGE];
}

/**
 * Returns true when a product has a client-supplied photo.
 * @param {string} productId
 * @returns {boolean}
 */
export function hasOriginalPhoto(productId) {
  return Boolean(productId && PRODUCT_IMAGE_REGISTRY[productId]?.isOriginalPhoto);
}
