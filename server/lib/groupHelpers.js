import mongoose from 'mongoose';
import { Group } from '../models/Group.js';
import { capitalizeName } from './text.js';

// Collapse extra spaces and trim. Non-strings become ''.
export function clean(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

// Validates a members array for group creation.
// Returns { members } on success or { error } on failure.
export function cleanMembers(input) {
  if (!Array.isArray(input)) return { error: 'Members must be a list of names.' };

  const names = input.map((value) => capitalizeName(clean(value))).filter(Boolean);
  if (names.length < 2) return { error: 'Add at least 2 members.' };
  if (names.length > 6) return { error: 'A group can have at most 6 members.' };

  const seen = new Set();
  const members = [];

  for (const name of names) {
    if (name.length > 24) return { error: 'Member names cannot be longer than 24 characters.' };
    const key = name.toLowerCase();
    if (seen.has(key)) return { error: `"${name}" is listed twice.` };
    seen.add(key);
    members.push(name);
  }

  return { members };
}

// The ownership rule, in one place.
// Finds the group ONLY if it exists AND belongs to the logged-in user.
// Otherwise sends 404 and returns null. Every group route starts with this.
export async function ownedGroup(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(404).json({ error: 'Group not found.' });
    return null;
  }

  const group = await Group.findOne({ _id: id, owner: req.user._id });
  if (!group) {
    res.status(404).json({ error: 'Group not found.' });
    return null;
  }

  return group;
}
