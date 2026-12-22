import { capitalizeName, titleCase } from './text.js';

/**
 * The UI (balance.js, ExpenseForm, overview.js…) identifies people by an `id`.
 * Inside a group, people are just names, so we use the lowercased name as the id.
 * Members are unique case-insensitively on the server, so ids never collide.
 */
export function memberId(name) {
  return String(name).trim().toLowerCase();
}

export function toPeople(members = []) {
  return members.map((name, index) => ({
    id: memberId(name),
    name: capitalizeName(name),
    tone: index % 6,
  }));
}

/**
 * The API stores whole paise as `amountPaise`. Older documents saved `amount`
 * in rupees, so fall back to converting those when reading legacy data.
 */
export function amountPaiseOf(doc) {
  if (Number.isInteger(doc?.amountPaise)) return doc.amountPaise;
  return Math.round(Number(doc?.amount ?? 0) * 100);
}

export function toExpense(doc, peopleByName) {
  const payer = peopleByName.get(memberId(doc.paidBy));

  const shared = (doc.sharedBy ?? [])
    .map((name) => peopleByName.get(memberId(name)))
    .filter(Boolean)
    .map((person) => person.id);

  return {
    id: doc._id,
    desc: titleCase(doc.description),
    amount: amountPaiseOf(doc),
    paidBy: payer?.id ?? '',
    sharedBy: shared.length ? shared : payer ? [payer.id] : [],
    createdAt: new Date(doc.date ?? doc.createdAt ?? Date.now()).getTime(),
  };
}

export function toApiExpense(expense, peopleById) {
  return {
    description: titleCase(expense.desc),
    amountPaise: expense.amount,
    paidBy: peopleById.get(expense.paidBy)?.name ?? expense.paidBy,
    sharedBy: expense.sharedBy.map((id) => peopleById.get(id)?.name).filter(Boolean),
  };
}

export function toGroup(doc) {
  const totalPaise = Number.isInteger(doc.totalPaise)
    ? doc.totalPaise
    : Math.round(Number(doc.total ?? 0) * 100);

  return {
    id: doc._id,
    name: titleCase(doc.name),
    members: (Array.isArray(doc.members) ? doc.members : []).map(capitalizeName),
    expenseCount: doc.expenseCount ?? 0,
    totalPaise,
    createdAt: new Date(doc.createdAt ?? Date.now()).getTime(),
  };
}

/**
 * Server settlement payments use `amountPaise`; the UI's SettleUp, formatAmount
 * and paid-payment keys all work in whole paise as `amount`.
 * Names are capitalised so "zoya" from older group docs shows as "Zoya" and
 * matches the keys already saved in localStorage.
 */
export function toSettlementPayments(doc) {
  return (doc?.payments ?? []).map((payment) => ({
    from: capitalizeName(payment.from),
    to: capitalizeName(payment.to),
    amount: payment.amountPaise,
  }));
}