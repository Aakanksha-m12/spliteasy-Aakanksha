import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { ExpenseDrawer } from '../components/ExpenseDrawer.jsx';
import { ExpenseList } from '../components/ExpenseList.jsx';
import { GroupIcon } from '../components/GroupIcon.jsx';
import { GroupMenu } from '../components/GroupMenu.jsx';
import { ArrowLeft, Plus } from '../components/Icons.jsx';
import { MemberChips } from '../components/MemberChips.jsx';
import { QuickAdd } from '../components/QuickAdd.jsx';
import { SettleUp } from '../components/SettleUp.jsx';
import { SummaryCard } from '../components/SummaryCard.jsx';
import { Toast } from '../components/Toast.jsx';
import { api } from '../lib/api.js';
import {
  toApiExpense,
  toExpense,
  toGroup,
  toPeople,
  toSettlementPayments,
} from '../lib/adapters.js';
import { useAuth } from '../lib/auth.jsx';
import { buildSettlements, computeBalances } from '../lib/balance.js';
import { formatAmount } from '../lib/money.js';
import { findSelfId } from '../lib/overview.js';
import { loadPaidPayments, paymentKey, savePaidPayments } from '../lib/paid.js';
import { capitalizeName } from '../lib/text.js';
import { useToast } from '../lib/useToast.js';

const MAX_MEMBERS = 6;

export function GroupPage() {
  const { groupId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { toast, notify, handleUndo } = useToast();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error | missing
  const [loadError, setLoadError] = useState('');
  const [settlementStatus, setSettlementStatus] = useState('loading'); // loading | ready | error
  const [settlementError, setSettlementError] = useState('');
  const [serverPayments, setServerPayments] = useState([]);
  const settlementSeq = useRef(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paidKeys, setPaidKeys] = useState(() => loadPaidPayments(groupId));
  const settleRef = useRef(null);

  const addFromQuery = searchParams.get('add') === '1';
  const settleFromQuery = searchParams.get('settle') === '1';

  useEffect(() => {
    setPaidKeys(loadPaidPayments(groupId));
  }, [groupId]);

  useEffect(() => {
    if (addFromQuery) setDrawerOpen(true);
  }, [addFromQuery]);

  const refreshSettlements = useCallback(async () => {
    // Sequence guard: ignore an older response if a newer refresh was started.
    const seq = settlementSeq.current + 1;
    settlementSeq.current = seq;

    setSettlementStatus('loading');
    setSettlementError('');

    try {
      const doc = await api.groups.settlements(groupId);
      if (settlementSeq.current !== seq) return;
      setServerPayments(toSettlementPayments(doc));
      setSettlementStatus('ready');
    } catch (error) {
      if (settlementSeq.current !== seq) return;
      if (error.status === 401) return; // AuthProvider is redirecting to /login
      setSettlementError(error.message);
      setSettlementStatus('error');
    }
  }, [groupId]);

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
      refreshSettlements();
    } catch (error) {
      if (error.status === 401) return; // AuthProvider is redirecting to /login
      if (error.status === 404) {
        setStatus('missing');
        return;
      }
      setLoadError(error.message);
      setStatus('error');
    }
  }, [groupId, refreshSettlements]);

  useEffect(() => {
    load();
  }, [load]);

  const people = useMemo(() => toPeople(group?.members ?? []), [group]);
  const selfId = useMemo(() => findSelfId(group?.members ?? [], user), [group, user]);
  const { total, rows } = useMemo(() => computeBalances(people, expenses), [people, expenses]);
  const computedPayments = useMemo(() => buildSettlements(rows), [rows]);
  const paidSet = useMemo(() => new Set(paidKeys), [paidKeys]);

  // Server result is the source of truth once ready; client-computed payments
  // keep the summary strip instant while loading or if the request fails.
  const paymentsSource = settlementStatus === 'ready' ? serverPayments : computedPayments;
  const outstandingPayments = useMemo(
    () => paymentsSource.filter((payment) => !paidSet.has(paymentKey(payment))),
    [paymentsSource, paidSet],
  );
  const peopleById = useMemo(() => new Map(people.map((person) => [person.id, person])), [people]);
  const peopleByName = useMemo(
    () => new Map(people.map((person) => [person.name.toLowerCase(), person])),
    [people],
  );

  useEffect(() => {
    document.title = group ? `${group.name} · SplitEasy` : 'SplitEasy';
  }, [group]);

  // "Settle up" from a row on the overview: bring the payment plan into view.
  useEffect(() => {
    if (status !== 'ready' || !settleFromQuery) return undefined;
    const timer = setTimeout(() => {
      settleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
    return () => clearTimeout(timer);
  }, [status, settleFromQuery, expenses.length]);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    if (searchParams.get('add') === '1') {
      const next = new URLSearchParams(searchParams);
      next.delete('add');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Desktop shortcut: press N to open the add-expense drawer (ignored while typing).
  useEffect(() => {
    if (status !== 'ready') return undefined;

    function onKeyDown(event) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== 'n' && event.key !== 'N') return;
      if (drawerOpen || confirmOpen) return;

      const target = event.target;
      if (target instanceof HTMLElement) {
        if (target.isContentEditable) return;
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      }
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;

      event.preventDefault();
      setDrawerOpen(true);
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [status, drawerOpen, confirmOpen]);

  async function addMember(raw) {
    if (!group) return false;
    const clean = capitalizeName(raw);
    if (!clean) return false;
    try {
      const doc = await api.groups.addMember(group.id, clean);
      setGroup((current) => (current ? { ...current, members: doc.members } : current));
      notify(`${clean} joined the group.`);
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
      refreshSettlements();
      return { ok: true };
    } catch (error) {
      notify(error.message);
      return { ok: false, error: error.message };
    }
  }

  function markPaid(payment) {
    const key = paymentKey(payment);
    if (paidKeys.includes(key)) return;

    const next = [...paidKeys, key];
    setPaidKeys(next);
    savePaidPayments(groupId, next);

    notify(
      `Marked ${payment.from} paying ${payment.to} (${formatAmount(payment.amount)}) as paid.`,
      () => {
        setPaidKeys((current) => {
          const restored = current.filter((item) => item !== key);
          savePaidPayments(groupId, restored);
          return restored;
        });
      },
    );
  }

  async function deleteExpense(expense) {
    try {
      await api.groups.expenses.remove(groupId, expense.id);
    } catch (error) {
      notify(error.message);
      return;
    }

    setExpenses((current) => current.filter((item) => item.id !== expense.id));
    refreshSettlements();

    notify(`Deleted “${expense.desc}”.`, async () => {
      try {
        const doc = await api.groups.expenses.create(groupId, toApiExpense(expense, peopleById));
        setExpenses((current) => [toExpense(doc, peopleByName), ...current]);
        refreshSettlements();
      } catch (error) {
        notify(error.message);
      }
    });
  }

  const closeConfirm = useCallback(() => {
    if (!deleting) setConfirmOpen(false);
  }, [deleting]);

  async function deleteGroup() {
    if (!group || deleting) return;
    setDeleting(true);
    try {
      await api.groups.remove(group.id);
      navigate('/groups', { replace: true });
    } catch (error) {
      if (error.status === 404) {
        navigate('/groups', { replace: true });
        return;
      }
      setDeleting(false);
      setConfirmOpen(false);
      notify(error.message);
    }
  }

  if (status === 'loading') {
    return (
      <div className="app">
        <AppHeader />
        <main className="page">
          <span className="sr-only" role="status">
            Loading this group…
          </span>
          <div aria-hidden="true">
            <span className="skel" style={{ width: 130, height: 13, marginBottom: 18 }} />
            <div className="gp-hero">
              <div className="gp-hero-main">
                <div className="gp-hero-title-row">
                  <span className="skel" style={{ width: 52, height: 52, borderRadius: 15, flex: 'none' }} />
                  <span className="skel" style={{ width: 'min(340px, 60vw)', height: 42 }} />
                </div>
              </div>
            </div>
            <div className="gp-glance">
              {[0, 1, 2].map((item) => (
                <div className="glance-item" key={item}>
                  <span className="skel" style={{ width: '40%', height: 12, marginBottom: 9 }} />
                  <span className="skel" style={{ width: '62%', height: 28, marginBottom: 9 }} />
                  <span className="skel" style={{ width: '48%', height: 12 }} />
                </div>
              ))}
            </div>
            <div className="gp-board">
              <div className="gp-col gp-col-main">
                <div className="gp-area-expenses">
                  <div className="panel">
                    <span className="skel" style={{ width: 120, height: 20, marginBottom: 20 }} />
                    {[0, 1, 2].map((row) => (
                      <div className="xrow" key={row}>
                        <div className="xrow-main">
                          <span className="skel" style={{ width: '45%', height: 16, marginBottom: 10 }} />
                          <span className="skel" style={{ width: '60%', height: 12 }} />
                        </div>
                        <span className="skel" style={{ width: 64, height: 20 }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="gp-col gp-col-side">
                <div className="gp-area-settle">
                  <div className="panel">
                    <span className="skel" style={{ width: 140, height: 20, marginBottom: 20 }} />
                    <span className="skel" style={{ display: 'block', width: '100%', height: 64, marginBottom: 12 }} />
                    <span className="skel" style={{ display: 'block', width: '100%', height: 64, marginBottom: 12 }} />
                    <span className="skel" style={{ display: 'block', width: '100%', height: 64 }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (status === 'missing') {
    return (
      <div className="app">
        <AppHeader />
        <main className="page">
          <div className="state-panel">
            <span className="ov-eyebrow">Not found</span>
            <h1 className="state-title">We couldn&apos;t find that group.</h1>
            <p className="state-copy">
              It may have been deleted, or it belongs to another account.
            </p>
            <Link to="/groups" className="btn btn-primary">
              <ArrowLeft size={14} /> Back to your groups
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="app">
        <AppHeader />
        <main className="page">
          <div className="error-banner" role="alert">
            <div>
              <p className="error-banner-title">Couldn&apos;t load this group</p>
              <p className="error-banner-copy">{loadError}</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={load}>
              Try again
            </button>
          </div>
        </main>
      </div>
    );
  }

  const expenseLabel = `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}`;

  return (
    <div className="app">
      <AppHeader />

      <main className="page">
        <Link to="/groups" className="back-link">
          <ArrowLeft size={13} /> All groups
        </Link>

        <header className="gp-hero">
          <div className="gp-hero-main">
            <p className="ov-eyebrow">Group</p>
            <div className="gp-hero-title-row">
              <GroupIcon name={group.name} className="gp-tile" />
              <h1 className="gp-title">{group.name}</h1>
            </div>
          </div>
          <div className="gp-hero-actions">
            <button
              type="button"
              className="btn btn-primary gp-add-btn"
              onClick={openDrawer}
              aria-haspopup="dialog"
              aria-controls="expense-drawer"
              aria-expanded={drawerOpen}
              aria-keyshortcuts="N"
              title="Add an expense (N)"
            >
              <Plus size={16} /> Add expense
              <kbd className="gp-add-kbd" aria-hidden="true">
                N
              </kbd>
            </button>
            <GroupMenu groupName={group.name} onDelete={() => setConfirmOpen(true)} />
          </div>
        </header>

        <MemberChips people={people} maxPeople={MAX_MEMBERS} onAdd={addMember} selfId={selfId} />

        <SummaryCard
          people={people}
          expenses={expenses}
          total={total}
          rows={rows}
          payments={outstandingPayments}
          selfId={selfId}
        />

        <div className="gp-board">
          <div className="gp-col gp-col-main">
            <div className="gp-area-expenses">
              <section className="panel" aria-label="Expenses">
                <div className="panel-head">
                  <h2 className="panel-title">Expenses</h2>
                  <span className="panel-note">
                    {expenses.length ? `${expenseLabel} · ${formatAmount(total)}` : 'nothing yet'}
                  </span>
                </div>
                <QuickAdd people={people} selfId={selfId} onAdd={addExpense} onMore={openDrawer} />
                <ExpenseList
                  expenses={expenses}
                  peopleById={peopleById}
                  selfId={selfId}
                  onDelete={deleteExpense}
                />
              </section>
            </div>
          </div>

          <div className="gp-col gp-col-side">
            <div className="gp-area-settle" ref={settleRef}>
              <SettleUp
                payments={outstandingPayments}
                status={settlementStatus}
                error={settlementError}
                onRetry={refreshSettlements}
                hasExpenses={expenses.length > 0}
                onMarkPaid={markPaid}
              />
            </div>
          </div>
        </div>
      </main>

      <button
        type="button"
        className="gp-add-fab"
        onClick={openDrawer}
        aria-haspopup="dialog"
        aria-controls="expense-drawer"
        aria-expanded={drawerOpen}
        aria-label="Add an expense"
      >
        <Plus size={18} /> Add expense
      </button>

      <ExpenseDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        people={people}
        selfId={selfId}
        onAdd={addExpense}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={`Delete “${group.name}”?`}
        copy={
          expenses.length
            ? `This also removes ${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}. This cannot be undone.`
            : 'This removes the group for you. This cannot be undone.'
        }
        confirmLabel="Delete group"
        busy={deleting}
        onCancel={closeConfirm}
        onConfirm={deleteGroup}
      />

      <Toast toast={toast} onUndo={handleUndo} />
    </div>
  );
}
