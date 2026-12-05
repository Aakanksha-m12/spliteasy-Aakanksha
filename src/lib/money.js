/**
 * Money lives in paise (integers) so ₹0.1 + ₹0.2 never becomes ₹0.30000000004.
 * Nothing in the UI should ever hold a float amount.
 */

export const MAX_AMOUNT = 100_000_000; // ₹10,00,000 — plenty for a shared flat or trip.

export function parseAmount(raw) {
  const cleaned = String(raw).replace(/[\s,₹]/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;

  const [whole, fraction = ''] = cleaned.split('.');
  const rupees = Number(whole);
  if (!Number.isSafeInteger(rupees)) return null;

  const paise = rupees * 100 + Number((fraction + '00').slice(0, 2));
  if (!Number.isSafeInteger(paise) || paise <= 0 || paise > MAX_AMOUNT) return null;
  return paise;
}

export function formatAmount(paise, { forcePaise = false } = {}) {
  const absolute = Math.abs(paise);
  const showPaise = forcePaise || absolute % 100 !== 0;
  const text = (absolute / 100).toLocaleString('en-IN', {
    minimumFractionDigits: showPaise ? 2 : 0,
    maximumFractionDigits: showPaise ? 2 : 0,
  });
  return `₹${text}`;
}

export function formatSigned(paise) {
  if (paise === 0) return '₹0';
  return `${paise > 0 ? '+' : '−'}${formatAmount(Math.abs(paise))}`;
}

/**
 * Split an amount evenly, in whole paise.
 * The first `remainder` people get one extra paisa, so the parts always add up.
 */
export function splitEvenly(paise, ids) {
  const parts = new Map();
  if (!ids.length) return parts;

  const base = Math.floor(paise / ids.length);
  const remainder = paise - base * ids.length;

  ids.forEach((id, index) => {
    parts.set(id, base + (index < remainder ? 1 : 0));
  });
  return parts;
}

export function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
