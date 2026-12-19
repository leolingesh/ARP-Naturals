// UI feedback only. Never modify the actual password submitted to Auth.
export function weakPassword(value, email = '') {
  if (typeof value !== 'string' || value.trim().length < 12) return true;
  const simple = value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const name = (email || '').split('@')[0].normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const base = simple.replace(/^\d+|\d+$/g, '');
  if (name.replace(/\d+$/, '').length >= 4 && (simple === name || base === name.replace(/\d+$/g, ''))) return true;
  if (/^(password|passw0rd|p4ssword|qwerty|qwertyuiop|qwertyuiopas|abcdef|abc|welcome|admin|administrator|arpnaturals|iloveyou|letmein|changeme)$/.test(base)) return true;
  if (simple.length >= 8 && ('1234567890'.repeat(3).includes(simple) || '0987654321'.repeat(3).includes(simple))) return true;
  return /^(.{1,6})\1+$/su.test(simple || value);
}
