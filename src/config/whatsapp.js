// Central WhatsApp configuration for ARP Natural's
// Verified owner number from original ARP Natural's catalog: R. A. Aruna (8489750728)

const env =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env
    : typeof process !== 'undefined' && process.env
      ? process.env
      : {};

// Verified ARP Natural's owner WhatsApp number in international digits-only format (India: 91 + 8489750728)
const VERIFIED_ARP_WHATSAPP_NUMBER = '918489750728';

/**
 * Normalizes a phone number string to digits only, ensuring Indian country code 91.
 * @param {string} raw
 * @returns {string}
 */
export function normalizeWhatsAppNumber(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `91${digits}`;
  }
  return digits;
}

/**
 * Validates that a WhatsApp number is in digits-only international format (12 digits for India: 91XXXXXXXXXX).
 * @param {string} number
 * @returns {boolean}
 */
export function isValidWhatsAppNumber(number) {
  return typeof number === 'string' && /^91[6-9]\d{9}$/.test(number);
}

const configuredRaw = env.VITE_ARP_WHATSAPP_NUMBER;
const normalizedConfigured = normalizeWhatsAppNumber(configuredRaw);

export const ARP_WHATSAPP_NUMBER = isValidWhatsAppNumber(normalizedConfigured)
  ? normalizedConfigured
  : VERIFIED_ARP_WHATSAPP_NUMBER;

// Human-readable formats without duplicating country code 91
export const LOCAL_WHATSAPP_NUMBER = ARP_WHATSAPP_NUMBER.startsWith('91') && ARP_WHATSAPP_NUMBER.length === 12
  ? ARP_WHATSAPP_NUMBER.slice(2)
  : ARP_WHATSAPP_NUMBER;

export const DISPLAY_WHATSAPP_NUMBER = ARP_WHATSAPP_NUMBER.startsWith('91') && ARP_WHATSAPP_NUMBER.length === 12
  ? `+91 ${ARP_WHATSAPP_NUMBER.slice(2)}`
  : `+${ARP_WHATSAPP_NUMBER}`;

export const FORMATTED_WHATSAPP_NUMBER = LOCAL_WHATSAPP_NUMBER.length === 10
  ? `${LOCAL_WHATSAPP_NUMBER.slice(0, 3)}-${LOCAL_WHATSAPP_NUMBER.slice(3, 4)}-${LOCAL_WHATSAPP_NUMBER.slice(4, 7)}-${LOCAL_WHATSAPP_NUMBER.slice(7)}`
  : LOCAL_WHATSAPP_NUMBER;

/**
 * Builds an official wa.me click-to-chat URL using the central ARP Natural's WhatsApp number.
 * Logs the destination number in development mode only for verification.
 * @param {string} message
 * @returns {string}
 */
export function buildWhatsAppUrl(message = '') {
  if (!isValidWhatsAppNumber(ARP_WHATSAPP_NUMBER)) {
    throw new Error('Invalid ARP Natural\'s WhatsApp configuration number.');
  }

  const encoded = encodeURIComponent(message);
  return `https://wa.me/${ARP_WHATSAPP_NUMBER}?text=${encoded}`;
}
