export const merchant = import.meta.env.VITE_STORE_UPI_ID?.trim();
export const online = /^[\w.-]+@[\w.-]+$/.test(merchant || '');
