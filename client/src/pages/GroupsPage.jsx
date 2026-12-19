import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader.jsx';
import { CreateGroupForm } from '../components/CreateGroupForm.jsx';
import { Footer } from '../components/Footer.jsx';
import { GroupCard } from '../components/GroupCard.jsx';
import { Mascot } from '../components/Mascot.jsx';
import { Plus } from '../components/Icons.jsx';
import { Toast } from '../components/Toast.jsx';
import { api } from '../lib/api.js';
import { toGroup } from '../lib/adapters.js';
import { formatAmount } from '../lib/money.js';
import { usePrefs } from '../lib/prefs.jsx';
import { useToast } from '../lib/useToast.js';

export function GroupsPage() {
  const { palette, setPalette } = usePrefs();
  const { toast, notify, handleUndo } = useToast();
  const navigate = useNavigate();

  const [groups, setGroups] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    setLoadError('');
    try {
      const docs = await api.groups.list();
      setGroups(docs.map(toGroup));
      setStatus('ready');
    } catch (error) {
      if (error.status === 401) return; // AuthProvider is already redirecting to /login
      setLoadError(error.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    document.title = 'Your groups · SplitEasy';
  }, []);

  const spentPaise = useMemo(
    () => groups.reduce((sum, group) => sum + group.totalPaise, 0),
    [groups],
  );

  const friendCount = useMemo(
    () => groups.reduce((sum, group) => sum + group.members.length, 0),
    [groups],
  );

  async function createGroup(payload) {
    try {
      const doc = await api.groups.create(payload);
      const group = toGroup({ ...doc, expenseCount: 0, total: 0 });
      setGroups((current) => [group, ...current]);
      navigate(`/groups/${group.id}`);
      return true;
    } catch (error) {
      notify(error.message);
      return false;
    }
  }

  async function deleteGroup(group) {
    const count = group.expenseCount;
    const question =
      count > 0
        ? `Delete “${group.name}” and its ${count} expense${count === 1 ? '' : 's'}? This cannot be undone.`
        : `Delete “${group.name}”?`;
    if (!window.confirm(question)) return;

    try {
      const result = await api.groups.remove(group.id);
      setGroups((current) => current.filter((item) => item.id !== group.id));
      notify(
        result.deletedExpenses
          ? `Deleted “${group.name}” and ${result.deletedExpenses} expense${result.deletedExpenses === 1 ? '' : 's'}.`
          : `Deleted “${group.name}”.`,
      );
    } catch (error) {
      if (error.status === 404) {
        setGroups((current) => current.filter((item) => item.id !== group.id));
        notify('That group was already gone.');
        return;
      }
      notify(error.message);
    }
  }

  return (
    <div className="app">
      <AppHeader />

      <div className="hero groups-hero">
        <div className="groups-hero-copy">
          <p className="groups-kicker">Your table</p>
          <h1 className="groups-title">
            Your <em>groups</em>
          </h1>
          <p className="hero-meta">
            {status === 'loading'
              ? 'Opening the tab…'
              : status === 'error'
                ? 'Server offline'
                : groups.length
                  ? `${groups.length} group${groups.length === 1 ? '' : 's'} · ${formatAmount(spentPaise)} tracked`
                  : 'No groups yet — open your first tab.'}
          </p>
        </div>

        {status === 'ready' && groups.length > 0 ? (
          <div className="groups-stats" aria-label="At a glance">
            <div className="stat-ticket">
              <span>Groups</span>
              <b>{groups.length}</b>
            </div>
            <div className="stat-ticket">
              <span>Friends</span>
              <b>{friendCount}</b>
            </div>
            <div className="stat-ticket stat-wide">
              <span>Tracked</span>
              <b>{formatAmount(spentPaise)}</b>
            </div>
          </div>
        ) : null}
      </div>

      <main className="groups-layout">
        <section className="groups-list" aria-label="Your groups" aria-busy={status === 'loading'}>
          {status === 'loading' ? (
            <>
              <span className="sr-only" role="status">
                Loading your groups…
              </span>
              <div className="group-skeletons" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div className="group-skeleton" key={i} style={{ '--i': i }}>
                    <span />
                    <span />
                    <span />
                  </div>
                ))}
              </div>
            </>
          ) : status === 'error' ? (
            <div className="state-card">
              <p className="state-title">Can’t reach the server</p>
              <p className="state-copy">{loadError}</p>
              <button type="button" className="btn-primary" onClick={load}>
                Try again
              </button>
            </div>
          ) : groups.length === 0 ? (
            <div className="groups-empty">
              <div className="empty-art" aria-hidden="true">
                <span className="empty-slip s1" />
                <span className="empty-slip s2" />
                <span className="empty-coin">₹</span>
              </div>
              <p className="empty-hand">Nothing on the table yet.</p>
              <p className="empty-copy">
                Name the group, add your friends, and SplitEasy keeps the tab — who
                paid, who owes, and who&apos;s already square.
              </p>
            </div>
          ) : (
            <ul className="group-grid">
              {groups.map((group, index) => (
                <li key={group.id} style={{ '--i': index }}>
                  <GroupCard group={group} onDelete={() => deleteGroup(group)} />
                </li>
              ))}
              <li className="group-add-li" style={{ '--i': groups.length }}>
                <div className="group-add-tile">
                  <span className="group-add-plus" aria-hidden="true">
                    <Plus size={18} />
                  </span>
                  <span className="group-add-text">
                    <b>More tabs welcome</b>
                    <span>Trips, flatmates, dinner clubs — add as many as you like.</span>
                  </span>
                </div>
              </li>
            </ul>
          )}
        </section>

        <aside className="groups-side">
          <CreateGroupForm onCreate={createGroup} />
        </aside>
      </main>

      <Footer palette={palette} onPalette={setPalette} />
      <Mascot variant="waiter" />
      <Toast toast={toast} onUndo={handleUndo} />
    </div>
  );
}
