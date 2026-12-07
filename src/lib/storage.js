export const PALETTES = [
  { id: 'trip', label: 'Trip', stage: '#C3D8CC', dark: '#121A16' },
  { id: 'hostel', label: 'Hostel', stage: '#DED4BD', dark: '#191710' },
  { id: 'flat', label: 'Flat', stage: '#E6D0C2', dark: '#1A1411' },
  { id: 'party', label: 'Party', stage: '#DDC9D2', dark: '#1A1317' },
];

const STORAGE_KEY = 'spliteasy.v1';
const MAX_PEOPLE = 6;

export const seed = {
  groupName: 'Goa Trip 2026',
  people: [
    { id: 'p-aman', name: 'Aman', tone: 0 },
    { id: 'p-riya', name: 'Riya', tone: 1 },
    { id: 'p-karan', name: 'Karan', tone: 2 },
  ],
  expenses: [
    {
      id: 'e-dinner',
      desc: 'Dinner at Thalassa',
      amount: 90_000,
      paidBy: 'p-aman',
      sharedBy: ['p-aman', 'p-riya', 'p-karan'],
      createdAt: 2,
    },
    {
      id: 'e-snacks',
      desc: 'Snacks & coffee',
      amount: 30_000,
      paidBy: 'p-riya',
      sharedBy: ['p-aman', 'p-riya', 'p-karan'],
      createdAt: 1,
    },
  ],
  theme: 'light',
  palette: 'trip',
};

export function prefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function cleanName(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 24) : '';
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !Array.isArray(data.people)) return null;

    const people = [];
    const seen = new Set();
    for (const person of data.people) {
      if (!person || typeof person.id !== 'string') continue;
      const name = cleanName(person.name);
      if (!name || seen.has(person.id)) continue;
      seen.add(person.id);
      people.push({
        id: person.id,
        name,
        tone: Number.isInteger(person.tone) ? ((person.tone % MAX_PEOPLE) + MAX_PEOPLE) % MAX_PEOPLE : people.length,
      });
      if (people.length === MAX_PEOPLE) break;
    }
    if (people.length < 2) return null;

    const ids = new Set(people.map((person) => person.id));
    const expenses = (Array.isArray(data.expenses) ? data.expenses : [])
      .filter(
        (expense) =>
          expense &&
          typeof expense.id === 'string' &&
          typeof expense.desc === 'string' &&
          expense.desc.trim() &&
          Number.isInteger(expense.amount) &&
          expense.amount > 0 &&
          ids.has(expense.paidBy) &&
          Array.isArray(expense.sharedBy),
      )
      .map((expense) => ({
        id: expense.id,
        desc: expense.desc.trim().slice(0, 60),
        amount: expense.amount,
        paidBy: expense.paidBy,
        sharedBy: expense.sharedBy.filter((id) => ids.has(id)),
        createdAt: Number(expense.createdAt) || 0,
      }))
      .filter((expense) => expense.sharedBy.length > 0);

    const groupName = cleanName(data.groupName) || 'Our group';

    return {
      groupName,
      people,
      expenses,
      theme: data.theme === 'dark' ? 'dark' : 'light',
      palette: PALETTES.some((palette) => palette.id === data.palette) ? data.palette : 'trip',
    };
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode / full storage: the app still works for this session.
  }
}
