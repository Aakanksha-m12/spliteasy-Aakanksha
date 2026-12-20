export const MAX_AMOUNT_PAISE = 100_000_000; // ₹10,00,000

/** Validate an integer paise amount. Returns an error sentence or null. */
export function checkAmountPaise(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return 'Amount must be a number.';
  if (!Number.isInteger(amount)) return 'Amount must be a whole number of paise.';
  if (amount <= 0) return 'Amount must be greater than 0.';
  if (amount > MAX_AMOUNT_PAISE) return 'Amount cannot be more than 10,00,000.';
  return null;
}

/**
 * Read the amount from a request body.
 * Canonical input is `amountPaise` (integer paise). Older clients that still
 * send `amount` in rupees are converted once, at the boundary, to whole paise.
 */
export function resolveAmountPaise(body = {}) {
  if (body.amountPaise !== undefined) {
    const error = checkAmountPaise(body.amountPaise);
    return error ? { error } : { value: body.amountPaise };
  }

  if (body.amount !== undefined) {
    const rupees = body.amount;
    if (typeof rupees !== 'number' || !Number.isFinite(rupees)) {
      return { error: 'Amount must be a number.' };
    }
    if (rupees <= 0) return { error: 'Amount must be greater than 0.' };
    if (rupees > MAX_AMOUNT_PAISE / 100) {
      return { error: 'Amount cannot be more than 10,00,000.' };
    }
    const paise = Math.round(rupees * 100);
    if (Math.abs(rupees * 100 - paise) > 1e-6) {
      return { error: 'Amount can have at most 2 decimal places.' };
    }
    const error = checkAmountPaise(paise);
    return error ? { error } : { value: paise };
  }

  return { error: 'Amount is required.' };
}

/** Whole paise for a document, including legacy rows saved as decimal rupees. */
export function amountPaiseOfExpense(doc) {
  if (Number.isInteger(doc?.amountPaise)) return doc.amountPaise;
  const legacy = Number(doc?.amount ?? 0);
  return Number.isFinite(legacy) ? Math.round(legacy * 100) : 0;
}

/** One expense shape leaves the API: amountPaise is always a whole integer. */
export function serializeExpense(doc) {
  const plain = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
  return {
    _id: plain._id,
    group: plain.group,
    description: plain.description,
    amountPaise: amountPaiseOfExpense(plain),
    paidBy: plain.paidBy,
    sharedBy: plain.sharedBy,
    date: plain.date,
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
  };
}
