import { memberId, toExpense, toPeople } from './adapters.js';
import { computeBalances } from './balance.js';
import { capitalizeName } from './text.js';

/**
 * The logged-in user is a member of a group when their name is in the
 * members list (groups created in the app always include it as "You").
 * Returns the matching member id (lowercased name) or null.
 */
export function findSelfId(members = [], user) {
  if (!user?.name) return null;
  const full = memberId(user.name);
  const first = memberId(user.name.trim().split(/\s+/)[0]);
  for (const name of members) {
    const id = memberId(name);
    if (id === full || id === first) return id;
  }
  return null;
}

/** The name that represents the user inside a new group (2–24 chars). */
export function selfNameForGroup(user) {
  const first = String(user?.name ?? '').trim().split(/\s+/)[0] || 'You';
  return capitalizeName(first).slice(0, 24);
}

/** Your balance in one group, in paise. Positive = you get back, negative = you owe. */
export function yourBalanceIn(group, expenseDocs = [], user) {
  const me = findSelfId(group.members, user);
  if (!me) return null;

  const people = toPeople(group.members);
  const byName = new Map(people.map((person) => [person.name.toLowerCase(), person]));
  const expenses = expenseDocs.map((doc) => toExpense(doc, byName));
  const { rows } = computeBalances(people, expenses);

  return rows.find((row) => row.id === me)?.balance ?? 0;
}

/** Builds the overview cards from groups that carry a `myBalance` (paise | null). */
export function summariseGroups(groups = []) {
  let youOwe = 0;
  let owedToYou = 0;
  let oweGroups = 0;
  let owedGroups = 0;
  let unsettled = 0;

  for (const group of groups) {
    const balance = group.myBalance;
    if (balance === null || balance === undefined) continue;
    if (balance < 0) {
      youOwe += -balance;
      oweGroups += 1;
      unsettled += 1;
    } else if (balance > 0) {
      owedToYou += balance;
      owedGroups += 1;
      unsettled += 1;
    }
  }

  return { youOwe, owedToYou, oweGroups, owedGroups, unsettled, total: groups.length };
}
