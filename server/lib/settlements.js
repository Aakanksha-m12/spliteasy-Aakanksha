import { amountPaiseOfExpense } from './money.js';

/** Split paise evenly; first `remainder` people get one extra paisa so the parts add up. */
function splitEvenly(paise, names) {
  const parts = new Map();
  if (!names.length) return parts;

  const base = Math.floor(paise / names.length);
  const remainder = paise % names.length;

  names.forEach((name, index) => {
    parts.set(name, base + (index < remainder ? 1 : 0));
  });
  return parts;
}

/**
 * Pure settle-up calculation.
 * members: string[]  e.g. ['Aman', 'Riya', 'Karan']
 * expenses: objects with paidBy, sharedBy, and amountPaise (or legacy amount in rupees)
 *
 * Returns:
 *   totalPaise  — sum of all expenses
 *   memberCount — number of members
 *   sharePaise  — equal share per head (Math.round(total / memberCount))
 *   balances    — [{ name, paidPaise, sharePaise, balancePaise }]  (+ = owed money)
 *   payments    — [{ from, to, amountPaise }]  (at most members − 1)
 */
export function calculateSettlements(members = [], expenses = []) {
  const names = Array.isArray(members) ? members.map((name) => String(name)) : [];
  const byKey = new Map(names.map((name) => [name.toLowerCase(), name]));

  const paid = new Map(names.map((name) => [name, 0]));
  const share = new Map(names.map((name) => [name, 0]));
  let totalPaise = 0;

  for (const expense of expenses) {
    // Works for modern amountPaise docs and legacy rupee `amount` docs.
    const amountPaise = amountPaiseOfExpense(expense);
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) continue;

    const payer = byKey.get(String(expense.paidBy ?? '').toLowerCase());
    if (!payer) continue;

    // sharedBy omitted or empty = everyone in the group shares it.
    const requested =
      Array.isArray(expense.sharedBy) && expense.sharedBy.length ? expense.sharedBy : names;
    const participants = [
      ...new Set(
        requested
          .map((name) => byKey.get(String(name ?? '').toLowerCase()))
          .filter(Boolean),
      ),
    ];
    if (!participants.length) continue;

    totalPaise += amountPaise;
    paid.set(payer, paid.get(payer) + amountPaise);

    for (const [name, part] of splitEvenly(amountPaise, participants)) {
      share.set(name, share.get(name) + part);
    }
  }

  const balances = names.map((name) => {
    const paidPaise = paid.get(name);
    const sharePaise = share.get(name);
    return { name, paidPaise, sharePaise, balancePaise: paidPaise - sharePaise };
  });

  // Positive balance = creditor (is owed), negative = debtor (owes).
  // Array.prototype.sort is stable in modern JS, so equal amounts keep member order.
  const debtors = balances
    .filter((row) => row.balancePaise < 0)
    .map((row) => ({ name: row.name, left: -row.balancePaise }))
    .sort((a, b) => b.left - a.left);

  const creditors = balances
    .filter((row) => row.balancePaise > 0)
    .map((row) => ({ name: row.name, left: row.balancePaise }))
    .sort((a, b) => b.left - a.left);

  const payments = [];
  let d = 0;
  let c = 0;

  while (d < debtors.length && c < creditors.length) {
    const amountPaise = Math.min(debtors[d].left, creditors[c].left);

    // Ignore anything smaller than 1 paisa (₹0.01) so rounding can never create a fake payment.
    if (amountPaise >= 1) {
      payments.push({
        from: debtors[d].name,
        to: creditors[c].name,
        amountPaise,
      });
    }

    debtors[d].left -= amountPaise;
    creditors[c].left -= amountPaise;

    if (debtors[d].left === 0) d += 1;
    if (creditors[c].left === 0) c += 1;
  }

  const memberCount = names.length;
  const sharePaise = memberCount ? Math.round(totalPaise / memberCount) : 0;

  return { totalPaise, memberCount, sharePaise, balances, payments };
}