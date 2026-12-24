// Account deletion rules and the cascade, kept separate from Express so they
// can be unit tested without a database connection.

// Demo accounts are shared publicly in the README, so they must never be erasable
// by whoever happens to be signed in to them. Override with DEMO_ACCOUNT_EMAILS.
export const DEFAULT_DEMO_EMAILS = 'demo@spliteasy.app,demo2@spliteasy.app';

/** True when `email` is one of the protected demo logins. */
export function isProtectedDemoAccount(email, raw = process.env.DEMO_ACCOUNT_EMAILS ?? DEFAULT_DEMO_EMAILS) {
  const list = String(raw ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(String(email ?? '').trim().toLowerCase());
}

/**
 * Delete every group owned by `userId`, all expenses inside those groups, and
 * finally the user. Children go first, so if a step fails midway the user still
 * exists and can retry. Models are injected for testing.
 */
export async function deleteAccountData(userId, { User, Group, Expense }) {
  const groups = await Group.find({ owner: userId }).select('_id');
  const groupIds = groups.map((group) => group._id);

  const removedExpenses = groupIds.length
    ? await Expense.deleteMany({ group: { $in: groupIds } })
    : { deletedCount: 0 };
  const removedGroups = await Group.deleteMany({ owner: userId });
  await User.deleteOne({ _id: userId });

  return {
    deletedGroups: removedGroups.deletedCount ?? 0,
    deletedExpenses: removedExpenses.deletedCount ?? 0,
  };
}
