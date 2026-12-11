import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Balances } from './components/Balances.jsx';
import { ExpenseForm } from './components/ExpenseForm.jsx';
import { Footer } from './components/Footer.jsx';
import { GroupBar } from './components/GroupBar.jsx';
import { Logo, Moon, Sun } from './components/Icons.jsx';
import { Receipt } from './components/Receipt.jsx';
import { SettleUp } from './components/SettleUp.jsx';
import { SummaryCard } from './components/SummaryCard.jsx';
import { Toast } from './components/Toast.jsx';
import { api } from './lib/api.js';
import { toApiExpense, toExpense, toPerson } from './lib/adapters.js';
import { buildSettlements, computeBalances, isUniformSplit } from './lib/balance.js';
import { formatAmount } from './lib/money.js';
import { defaultPrefs, loadPrefs, PALETTES, prefersDark, savePrefs } from './lib/storage.js';

const MAX_PEOPLE = 6;

function firstPrefs() {
  const stored = loadPrefs();
  if (stored) return stored;
  return { ...defaultPrefs, theme: prefersDark() ? 'dark' : 'light' };
}

export default function App() {
  const [prefs, setPrefs] = useState(firstPrefs);
  const { groupName, theme, palette } = prefs;

  const [people, setPeople] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const undoRef = useRef(null);

  const { total, rows } = useMemo(() => computeBalances(people, expenses), [people, expenses]);
  const allShared = useMemo(() => isUniformSplit(people, expenses), [people, expenses]);
  const payments = useMemo(() => buildSettlements(rows), [rows]);
  const peopleById = useMemo(() => new Map(people.map((person) => [person.id, person])), [people]);
  const peopleByName = useMemo(
    () => new Map(people.map((person) => [person.name.toLowerCase(), person])),
    [people],
  );

  const applyDocs = useCallback((peopleDocs, expenseDocs) => {
    const nextPeople = peopleDocs.map(toPerson);
    const byName = new Map(nextPeople.map((person) => [person.name.toLowerCase(), person]));
    setPeople(nextPeople);
    setExpenses(expenseDocs.map((doc) => toExpense(doc, byName)));
  }, []);

  const load = useCallback(async () => {
    setStatus('loading');
    setLoadError('');
    try {
      const [peopleDocs, expenseDocs] = await Promise.all([api.people.list(), api.expenses.list()]);
      applyDocs(peopleDocs, expenseDocs);
      setStatus('ready');
    } catch (error) {
      setLoadError(error.message);
      setStatus('error');
    }
  }, [applyDocs]);

  useEffect(() => {
    load();
  }, [load]);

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
    savePrefs(prefs);
  }, [prefs]);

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
    setPrefs((current) => ({ ...current, groupName: value.slice(0, 40) }));
  }

  function tidyGroupName() {
    setPrefs((current) => {
      const clean = current.groupName.replace(/\s+/g, ' ').trim();
      return { ...current, groupName: clean || 'Our group' };
    });
  }

  async function addPerson(raw) {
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

    try {
      const doc = await api.people.create(name);
      setPeople((current) => [...current, toPerson(doc, current.length)]);
      return true;
    } catch (error) {
      notify(error.message);
      return false;
    }
  }

  async function removePerson(person) {
    if (people.length <= 2) {
      notify('A group needs at least two people.');
      return;
    }

    const involved = expenses.filter(
      (expense) => expense.paidBy === person.id || expense.sharedBy.includes(person.id),
    );

    if (involved.length) {
      const ok = window.confirm(
        `Remove ${person.name}? This also deletes ${involved.length} expense${
          involved.length === 1 ? '' : 's'
        } they are part of.`,
      );
      if (!ok) return;
    }

    try {
      const result = await api.people.remove(person.id);
      const [peopleDocs, expenseDocs] = await Promise.all([api.people.list(), api.expenses.list()]);
      applyDocs(peopleDocs, expenseDocs);

      notify(
        result.deletedExpenses
          ? `Removed ${person.name} and ${result.deletedExpenses} expense${
              result.deletedExpenses === 1 ? '' : 's'
            }.`
          : `Removed ${person.name}.`,
      );
    } catch (error) {
      notify(error.message);
    }
  }

  async function addExpense(payload) {
    try {
      const doc = await api.expenses.create(toApiExpense(payload, peopleById));
      setExpenses((current) => [toExpense(doc, peopleByName), ...current]);
      return true;
    } catch (error) {
      notify(error.message);
      return false;
    }
  }

  async function deleteExpense(expense) {
    try {
      await api.expenses.remove(expense.id);
    } catch (error) {
      notify(error.message);
      return;
    }

    setExpenses((current) => current.filter((item) => item.id !== expense.id));

    notify(`Deleted “${expense.desc}”.`, async () => {
      try {
        const doc = await api.expenses.create(toApiExpense(expense, peopleById));
        setExpenses((current) => [toExpense(doc, peopleByName), ...current]);
      } catch (error) {
        notify(error.message);
      }
    });
  }

  const ready = status === 'ready';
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
          onClick={() =>
            setPrefs((current) => ({ ...current, theme: current.theme === 'dark' ? 'light' : 'dark' }))
          }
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
          {!ready
            ? status === 'loading'
              ? 'Opening the tab…'
              : 'Server offline'
            : `${people.length} friends · ${expenses.length ? expenseLabel : 'no expenses yet'}${
                expenses.length ? ` · ${formatAmount(total)} spent` : ''
              }`}
        </p>
      </div>

      {ready ? (
        <GroupBar people={people} maxPeople={MAX_PEOPLE} onAdd={addPerson} onRemove={removePerson} />
      ) : null}

      {status === 'loading' ? (
        <main>
          <div className="state-card">
            <p className="state-title">Opening the tab…</p>
            <p className="state-copy">Fetching your people and expenses from the server.</p>
          </div>
        </main>
      ) : status === 'error' ? (
        <main>
          <div className="state-card">
            <p className="state-title">Can’t reach the server</p>
            <p className="state-copy">{loadError}</p>
            <button type="button" className="btn-primary" onClick={load}>
              Try again
            </button>
          </div>
        </main>
      ) : (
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
      )}

      <Footer
        palette={palette}
        onPalette={(next) => setPrefs((current) => ({ ...current, palette: next }))}
      />

      <Toast toast={toast} onUndo={handleUndo} />
    </div>
  );
}