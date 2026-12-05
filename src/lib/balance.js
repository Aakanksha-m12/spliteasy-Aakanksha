import { splitEvenly } from './money.js';

/**
 * Paid − share for every person.
 * Share is calculated per expense, so per-expense participants are respected.
 */
export function computeBalances(people, expenses) {
  const paid = new Map(people.map((person) => [person.id, 0]));
  const share = new Map(people.map((person) => [person.id, 0]));
  let total = 0;

  for (const expense of expenses) {
    total += expense.amount;

    if (paid.has(expense.paidBy)) {
      paid.set(expense.paidBy, paid.get(expense.paidBy) + expense.amount);
    }

    const participants = expense.sharedBy.filter((id) => share.has(id));
    for (const [id, part] of splitEvenly(expense.amount, participants)) {
      share.set(id, share.get(id) + part);
    }
  }

  const rows = people.map((person) => {
    const personPaid = paid.get(person.id) ?? 0;
    const personShare = share.get(person.id) ?? 0;
    return {
      ...person,
      paid: personPaid,
      share: personShare,
      balance: personPaid - personShare,
    };
  });

  return { total, rows };
}

/** True when every expense is shared by everyone — the brief's "equal share" case. */
export function isUniformSplit(people, expenses) {
  if (!expenses.length) return true;
  return expenses.every((expense) =>
    people.every((person) => expense.sharedBy.includes(person.id)),
  );
}

/**
 * Turn balances into the fewest payments that clear the group (greedy match).
 * Positive balances are owed money, negative balances owe money.
 */
export function buildSettlements(rows) {
  const debtors = rows
    .filter((row) => row.balance < 0)
    .map((row) => ({ name: row.name, left: -row.balance }))
    .sort((a, b) => b.left - a.left);

  const creditors = rows
    .filter((row) => row.balance > 0)
    .map((row) => ({ name: row.name, left: row.balance }))
    .sort((a, b) => b.left - a.left);

  const payments = [];
  let debtor = 0;
  let creditor = 0;

  while (debtor < debtors.length && creditor < creditors.length) {
    const amount = Math.min(debtors[debtor].left, creditors[creditor].left);
    if (amount > 0) {
      payments.push({
        from: debtors[debtor].name,
        to: creditors[creditor].name,
        amount,
      });
    }
    debtors[debtor].left -= amount;
    creditors[creditor].left -= amount;

    if (debtors[debtor].left === 0) debtor += 1;
    if (creditors[creditor].left === 0) creditor += 1;
  }

  return payments;
}
