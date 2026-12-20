const KEY_PREFIX = 'spliteasy.paid.v1.';

/** Stable identity for a suggested payment, so it survives re-renders. */
export function paymentKey(payment) {
  return `${payment.from}|${payment.to}|${payment.amount}`;
}

/** Payments the user has marked as paid on this device, scoped to one group. */
export function loadPaidPayments(groupId) {
  if (!groupId || typeof localStorage === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(`${KEY_PREFIX}${groupId}`) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function savePaidPayments(groupId, keys) {
  if (!groupId || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(`${KEY_PREFIX}${groupId}`, JSON.stringify(keys));
  } catch {
    // Storage can be unavailable (private mode / quota); marking paid still works for this visit.
  }
}
