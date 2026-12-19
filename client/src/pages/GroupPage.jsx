import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader.jsx';
import { Balances } from '../components/Balances.jsx';
import { ExpenseForm } from '../components/ExpenseForm.jsx';
import { Footer } from '../components/Footer.jsx';
import { ArrowLeft } from '../components/Icons.jsx';
import { MemberChips } from '../components/MemberChips.jsx';
import { Mascot } from '../components/Mascot.jsx';
import { Receipt } from '../components/Receipt.jsx';
import { SettleUp } from '../components/SettleUp.jsx';
import { SummaryCard } from '../components/SummaryCard.jsx';
import { Toast } from '../components/Toast.jsx';
import { api } from '../lib/api.js';
import { toApiExpense, toExpense, toGroup, toPeople } from '../lib/adapters.js';
import { buildSettlements, computeBalances, isUniformSplit } from '../lib/balance.js';
import { formatAmount } from '../lib/money.js';
import { usePrefs } from '../lib/prefs.jsx';
import { useToast } from '../lib/useToast.js';

const MAX_MEMBERS = 6;

export function GroupPage() {
  const { groupId } = useParams();
  const { palette, setPalette } = usePrefs();
  const { toast, notify, handleUndo } = useToast();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error | missing
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    setLoadError('');
    try {
      // No single-group GET route, so read the list (for name + members) and the expenses.
      const [groupDocs, expenseDocs] = await Promise.all([
        api.groups.list(),
        api.groups.expenses.list(groupId),
      ]);

      const found = groupDocs.map(toGroup).find((item) => item.id === groupId);
      if (!found) {
        setStatus('missing');
        return;
      }

      const nextPeople = toPeople(found.members);
      const byName = new Map(nextPeople.map((person) => [person.name.toLowerCase(), person]));

      setGroup(found);
      setExpenses(expenseDocs.map((doc) => toExpense(doc, byName)));
      setStatus('ready');
    } catch (error) {
      if (error.status === 401) return; // AuthProvider is redirecting to /login
      if (error.status === 404) {
        setStatus('missing');
        return;
      }
      setLoadError(error.message);
      setStatus('error');
    }
  }, [groupId]);

  useEffect(() => {
    load();
  }, [load]);

  const people = useMemo(() => toPeople(group?.members ?? []), [group]);
  const { total, rows } = useMemo(() => computeBalances(people, expenses), [people, expenses]);
  const allShared = useMemo(() => isUniformSplit(people, expenses), [people, expenses]);
  const payments = useMemo(() => buildSettlements(rows), [rows]);
  const peopleById = useMemo(() => new Map(people.map((person) => [person.id, person])), [people]);
  const peopleByName = useMemo(
    () => new Map(people.map((person) => [person.name.toLowerCase(), person])),
    [people],
  );

  useEffect(() => {
    document.title = group ? `${group.name} · SplitEasy` : 'SplitEasy';
  }, [group]);

  async function addMember(raw) {
    if (!group) return false;
    try {
      const doc = await api.groups.addMember(group.id, raw);
      setGroup((current) => (current ? { ...current, members: doc.members } : current));
      notify(`${raw} joined the group.`);
      return true;
    } catch (error) {
      notify(error.message);
      return false;
    }
  }

  async function addExpense(payload) {
    try {
      const doc = await api.groups.expenses.create(groupId, toApiExpense(payload, peopleById));
      setExpenses((current) => [toExpense(doc, peopleByName), ...current]);
      return true;
    } catch (error) {
      notify(error.message);
      return false;
    }
  }

  async function deleteExpense(expense) {
    try {
      await api.groups.expenses.remove(groupId, expense.id);
    } catch (error) {
      notify(error.message);
      return;
    }

    setExpenses((current) => current.filter((item) => item.id !== expense.id));

    notify(`Deleted “${expense.desc}”.`, async () => {
      try {
        const doc = await api.groups.expenses.create(groupId, toApiExpense(expense, peopleById));
        setExpenses((current) => [toExpense(doc, peopleByName), ...current]);
      } catch (error) {
        notify(error.message);
      }
    });
  }

  if (status === 'loading') {
    return (
      <div className="app">
        <AppHeader />
        <main>
          <div className="state-card">
            <p className="state-title">Opening the tab…</p>
            <p className="state-copy">Fetching this group’s expenses from the server.</p>
          </div>
        </main>
        <Footer palette={palette} onPalette={setPalette} />
      </div>
    );
  }

  if (status === 'missing') {
    return (
      <div className="app">
        <AppHeader />
        <main>
          <div className="state-card">
            <p className="state-title">Group not found</p>
            <p className="state-copy">This group doesn’t exist, or it belongs to another account.</p>
            <Link to="/groups" className="btn-primary state-link">
              Back to your groups
            </Link>
          </div>
        </main>
        <Footer palette={palette} onPalette={setPalette} />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="app">
        <AppHeader />
        <main>
          <div className="state-card">
            <p className="state-title">Can’t reach the server</p>
            <p className="state-copy">{loadError}</p>
            <button type="button" className="btn-primary" onClick={load}>
              Try again
            </button>
          </div>
        </main>
        <Footer palette={palette} onPalette={setPalette} />
      </div>
    );
  }

  const expenseLabel = `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}`;

  return (
    <div className="app">
      <AppHeader />

      <div className="hero">
        <Link to="/groups" className="back-link">
          <ArrowLeft size={13} /> All groups
        </Link>
        <h1 className="group-name group-title">{group.name}</h1>
        <p className="hero-meta">
          {`${people.length} friends · ${expenses.length ? expenseLabel : 'no expenses yet'}${
            expenses.length ? ` · ${formatAmount(total)} spent` : ''
          }`}
        </p>
      </div>

      <MemberChips people={people} maxPeople={MAX_MEMBERS} onAdd={addMember} />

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

      <Footer palette={palette} onPalette={setPalette} />
      <Mascot variant="bird" />
      <Toast toast={toast} onUndo={handleUndo} />
    </div>
  );
}
