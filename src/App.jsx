import { useEffect, useMemo, useRef, useState } from 'react';
import { Balances } from './components/Balances.jsx';
import { ExpenseForm } from './components/ExpenseForm.jsx';
import { Footer } from './components/Footer.jsx';
import { GroupBar } from './components/GroupBar.jsx';
import { Logo, Moon, Sun } from './components/Icons.jsx';
import { Receipt } from './components/Receipt.jsx';
import { SettleUp } from './components/SettleUp.jsx';
import { SummaryCard } from './components/SummaryCard.jsx';
import { Toast } from './components/Toast.jsx';
import { buildSettlements, computeBalances, isUniformSplit } from './lib/balance.js';
import { formatAmount, uid } from './lib/money.js';
import { loadState, PALETTES, prefersDark, saveState, seed } from './lib/storage.js';

const MAX_PEOPLE = 6;

function firstState() {
  const stored = loadState();
  if (stored) return stored;
  return {
    ...seed,
    theme: prefersDark() ? 'dark' : 'light',
  };
}

export default function App() {
  const [state, setState] = useState(firstState);
  const { groupName, people, expenses, theme, palette } = state;

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const undoRef = useRef(null);

  const { total, rows } = useMemo(() => computeBalances(people, expenses), [people, expenses]);
  const allShared = useMemo(() => isUniformSplit(people, expenses), [people, expenses]);
  const payments = useMemo(() => buildSettlements(rows), [rows]);
  const peopleById = useMemo(() => new Map(people.map((person) => [person.id, person])), [people]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.palette = palette;

    const meta = document.querySelector('meta[name="theme-color"]');
    const stock = PALETTES.find((option) => option.id === palette);
    const stage = theme === 'dark' ? (stock?.dark ?? '#121A16') : (stock?.stage ?? '#C3D8CC');
    if (meta) meta.setAttribute('content', stage);
  }, [theme, palette]);

  useEffect(() => {
    document.title = `${groupName.trim() || 'SplitEasy'} · SplitEasy`;
  }, [groupName]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  function notify(message, undo = null) {
    clearTimeout(toastTimer.current);
    undoRef.current = undo;
    setToast({ message, undo: Boolean(undo), id: Date.now() });
    toastTimer.current = setTimeout(
      () => {
        setToast(null);
        undoRef.current = null;
      },
      undo ? 6000 : 4000,
    );
  }

  function handleUndo() {
    const undo = undoRef.current;
    if (!undo) return;
    clearTimeout(toastTimer.current);
    undoRef.current = null;
    undo();
    setToast(null);
  }

  function renameGroup(value) {
    setState((current) => ({ ...current, groupName: value.slice(0, 40) }));
  }

  function tidyGroupName() {
    setState((current) => {
      const clean = current.groupName.replace(/\s+/g, ' ').trim();
      return { ...current, groupName: clean || 'Our group' };
    });
  }

  function addPerson(raw) {
    const name = String(raw).replace(/\s+/g, ' ').trim();

    if (!name) {
      notify('Give your friend a name first.');
      return false;
    }
    if (people.length >= MAX_PEOPLE) {
      notify('Six is the limit for one group.');
      return false;
    }
    if (people.some((person) => person.name.toLowerCase() === name.toLowerCase())) {
      notify(`${name} is already in the group.`);
      return false;
    }

    const tone = [0, 1, 2, 3, 4, 5].find((candidate) => !people.some((person) => person.tone === candidate)) ?? 0;

    setState((current) => ({
      ...current,
      people: [...current.people, { id: uid('p'), name: name.slice(0, 18), tone }],
    }));
    return true;
  }

  function removePerson(person) {
    if (people.length <= 2) {
      notify('A group needs at least two people.');
      return;
    }

    const involved = expenses.some(
      (expense) => expense.paidBy === person.id || expense.sharedBy.includes(person.id),
    );
    if (involved) {
      notify(`${person.name} is part of an expense — delete that one first.`);
      return;
    }

    setState((current) => ({
      ...current,
      people: current.people.filter((member) => member.id !== person.id),
    }));
  }

  function addExpense(payload) {
    const expense = { id: uid('e'), createdAt: Date.now(), ...payload };
    setState((current) => ({ ...current, expenses: [expense, ...current.expenses] }));
  }

  function deleteExpense(expense) {
    const index = expenses.findIndex((item) => item.id === expense.id);
    if (index === -1) return;

    setState((current) => ({
      ...current,
      expenses: current.expenses.filter((item) => item.id !== expense.id),
    }));

    notify(`Deleted “${expense.desc}”.`, () => {
      setState((current) => {
        if (current.expenses.some((item) => item.id === expense.id)) return current;
        const next = [...current.expenses];
        next.splice(Math.min(index, next.length), 0, expense);
        return { ...current, expenses: next };
      });
    });
  }

  const expenseLabel = `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}`;

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="mark">
            <Logo />
          </span>
          <span className="wordmark">SplitEasy</span>
        </div>

        <button
          type="button"
          className="theme-pill"
          onClick={() => setState((current) => ({ ...current, theme: current.theme === 'dark' ? 'light' : 'dark' }))}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </header>

      <div className="hero">
        <input
          className="group-name"
          value={groupName}
          onChange={(event) => renameGroup(event.target.value)}
          onBlur={tidyGroupName}
          maxLength={40}
          aria-label="Group name"
          title="Click to rename your group"
          spellCheck={false}
        />
        <p className="hero-meta">
          {people.length} friends · {expenses.length ? expenseLabel : 'no expenses yet'}
          {expenses.length ? ` · ${formatAmount(total)} spent` : ''}
        </p>
      </div>

      <GroupBar people={people} maxPeople={MAX_PEOPLE} onAdd={addPerson} onRemove={removePerson} />

      <main>
        <SummaryCard
          people={people}
          expenses={expenses}
          total={total}
          rows={rows}
          allShared={allShared}
        />

        <div className="board">
          <div className="board-main">
            <Receipt
              people={people}
              expenses={expenses}
              peopleById={peopleById}
              onDelete={deleteExpense}
              total={total}
            />

            <div className="settle-wrap">
              <SettleUp payments={payments} hasExpenses={expenses.length > 0} />
            </div>
          </div>

          <div className="board-side">
            <div className="form-wrap">
              <ExpenseForm people={people} onAdd={addExpense} />
            </div>

            <div className="balances-wrap">
              <Balances rows={rows} />
            </div>
          </div>
        </div>
      </main>

      <Footer palette={palette} onPalette={(next) => setState((current) => ({ ...current, palette: next }))} />

      <Toast toast={toast} onUndo={handleUndo} />
    </div>
  );
}
