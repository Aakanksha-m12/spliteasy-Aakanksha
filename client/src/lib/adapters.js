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
    name,
    tone: index % 6,
  }));
}

export function toExpense(doc, peopleByName) {
  const payer = peopleByName.get(memberId(doc.paidBy));

  const shared = (doc.sharedBy ?? [])
    .map((name) => peopleByName.get(memberId(name)))
    .filter(Boolean)
    .map((person) => person.id);

  return {
    id: doc._id,
    desc: doc.description,
    amount: Math.round(Number(doc.amount) * 100),
    paidBy: payer?.id ?? '',
    sharedBy: shared.length ? shared : payer ? [payer.id] : [],
    createdAt: new Date(doc.date ?? doc.createdAt ?? Date.now()).getTime(),
  };
}

export function toApiExpense(expense, peopleById) {
  return {
    description: expense.desc,
    amount: expense.amount / 100,
    paidBy: peopleById.get(expense.paidBy)?.name ?? expense.paidBy,
    sharedBy: expense.sharedBy.map((id) => peopleById.get(id)?.name).filter(Boolean),
  };
}

export function toGroup(doc) {
  return {
    id: doc._id,
    name: doc.name,
    members: Array.isArray(doc.members) ? doc.members : [],
    expenseCount: doc.expenseCount ?? 0,
    totalPaise: Math.round(Number(doc.total ?? 0) * 100),
    createdAt: new Date(doc.createdAt ?? Date.now()).getTime(),
  };
}