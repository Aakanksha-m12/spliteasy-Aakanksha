export function toPerson(doc, index) {
  return {
    id: doc._id,
    name: doc.name,
    tone: index % 6,
  };
}

export function toExpense(doc, peopleByName) {
  const payer = peopleByName.get(String(doc.paidBy).toLowerCase());

  const shared = (doc.sharedBy ?? [])
    .map((name) => peopleByName.get(String(name).toLowerCase()))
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