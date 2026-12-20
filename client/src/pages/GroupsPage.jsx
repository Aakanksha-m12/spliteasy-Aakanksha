import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader.jsx';
import { GroupRow } from '../components/GroupRow.jsx';
import { Plus, Search, X } from '../components/Icons.jsx';
import { NewGroupModal } from '../components/NewGroupModal.jsx';
import { OverviewStats } from '../components/OverviewStats.jsx';
import { Toast } from '../components/Toast.jsx';
import { api } from '../lib/api.js';
import { toGroup } from '../lib/adapters.js';
import { useAuth } from '../lib/auth.jsx';
import { selfNameForGroup, summariseGroups, yourBalanceIn } from '../lib/overview.js';
import { useToast } from '../lib/useToast.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unsettled', label: 'Unsettled' },
  { id: 'settled', label: 'Settled' },
];

const SORTS = [
  { id: 'recent', label: 'Recently added' },
  { id: 'name', label: 'Name A–Z' },
  { id: 'spent', label: 'Most spent' },
];

/** A group is "unsettled" for you when your balance is a non-zero number. */
function isUnsettled(group) {
  return typeof group.myBalance === 'number' && group.myBalance !== 0;
}

function matchesQuery(group, query) {
  if (!query) return true;
  const haystack = [group.name, ...group.members].join(' ').toLowerCase();
  return haystack.includes(query);
}

function sortGroups(groups, sort) {
  const list = [...groups];
  if (sort === 'name') {
    return list.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }
  if (sort === 'spent') {
    return list.sort((a, b) => b.totalPaise - a.totalPaise || b.createdAt - a.createdAt);
  }
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

export function GroupsPage() {
  const { user } = useAuth();
  const { toast, handleUndo } = useToast();
  const navigate = useNavigate();

  const [groups, setGroups] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loadError, setLoadError] = useState('');

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('recent');
  const [modalOpen, setModalOpen] = useState(false);

  const selfName = useMemo(() => selfNameForGroup(user), [user]);

  const load = useCallback(async () => {
    setStatus('loading');
    setLoadError('');
    try {
      const docs = await api.groups.list();
      const base = docs.map(toGroup);

      // No aggregate route on the API, so read each group's expenses in parallel
      // and work out "your balance" on the client.
      const withBalances = await Promise.all(
        base.map(async (group) => {
          try {
            const expenseDocs = await api.groups.expenses.list(group.id);
            return { ...group, myBalance: yourBalanceIn(group, expenseDocs, user) };
          } catch (error) {
            if (error.status === 401) throw error;
            // Couldn't read this group's expenses: keep the row but don't guess a balance.
            return { ...group, myBalance: undefined };
          }
        }),
      );

      setGroups(withBalances);
      setStatus('ready');
    } catch (error) {
      if (error.status === 401) return; // AuthProvider is already redirecting to /login
      setLoadError(error.message);
      setStatus('error');
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    document.title = 'Your groups · SplitEasy';
  }, []);

  const openModal = useCallback(() => setModalOpen(true), []);
  const closeModal = useCallback(() => setModalOpen(false), []);

  const createGroup = useCallback(
    async (payload) => {
      try {
        const doc = await api.groups.create(payload);
        const group = {
          ...toGroup({ ...doc, expenseCount: 0, total: 0 }),
          myBalance: 0, // you were added as the first member, nothing spent yet
        };
        setGroups((current) => [group, ...current]);
        setModalOpen(false);
        navigate(`/groups/${group.id}`);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [navigate],
  );

  const summary = useMemo(() => summariseGroups(groups), [groups]);

  const visibleGroups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = groups.filter((group) => {
      if (!matchesQuery(group, needle)) return false;
      if (filter === 'unsettled') return isUnsettled(group);
      if (filter === 'settled') return !isUnsettled(group);
      return true;
    });
    return sortGroups(filtered, sort);
  }, [groups, query, filter, sort]);

  const hasGroups = groups.length > 0;
  const isSearching = query.trim().length > 0 || filter !== 'all';

  function clearSearch() {
    setQuery('');
    setFilter('all');
  }

  let stateContent = null;

  if (status === 'loading') {
    stateContent = (
      <>
        <span className="sr-only" role="status">
          Loading your groups…
        </span>
        <div aria-hidden="true">
          {[0, 1, 2].map((row) => (
            <div className="grow-skel" key={row}>
              <span className="skel sk-tile" />
              <div className="sk-lines">
                <span className="skel sk-l1" />
                <span className="skel sk-l2" />
              </div>
              <div className="sk-right">
                <span className="skel sk-pill" />
                <span className="skel sk-btn" />
              </div>
            </div>
          ))}
        </div>
      </>
    );
  } else if (status === 'error') {
    stateContent = (
      <div className="ledger-pad">
        <div className="error-banner" role="alert">
          <div>
            <p className="error-banner-title">Couldn&apos;t load your groups</p>
            <p className="error-banner-copy">{loadError}</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={load}>
            Try again
          </button>
        </div>
      </div>
    );
  } else if (!hasGroups) {
    stateContent = (
      <div className="lstate">
        <div className="empty-art" aria-hidden="true">
          <i />
          <i />
        </div>
        <h2>No groups yet.</h2>
        <p>
          Name a group, add the people you split with, and SplitEasy keeps track of who paid
          what and who owes whom.
        </p>
        <button type="button" className="btn btn-primary" onClick={openModal}>
          <Plus size={15} /> New group
        </button>
      </div>
    );
  } else if (visibleGroups.length === 0) {
    const noSearchMatch = query.trim().length > 0;
    stateContent = (
      <div className="lstate">
        <h2>{noSearchMatch ? 'No groups match that search.' : 'Nothing here right now.'}</h2>
        <p>
          {noSearchMatch
            ? `Nothing called “${query.trim()}” in this view. Try another name or clear the search.`
            : filter === 'unsettled'
              ? 'Every group you are part of is settled up. Nothing pending.'
              : 'No settled groups yet. Once balances reach zero they will show up here.'}
        </p>
        <button type="button" className="btn btn-outline" onClick={clearSearch}>
          <X size={14} /> Clear search &amp; filters
        </button>
      </div>
    );
  } else {
    stateContent = (
      <ul className="glist">
        {visibleGroups.map((group) => (
          <GroupRow group={group} key={group.id} />
        ))}
      </ul>
    );
  }

  return (
    <div className="app">
      <AppHeader />

      <main className="page">
        <header className="ov-hero">
          <div className="ov-hero-copy">
            <p className="ov-eyebrow">Overview</p>
            <h1 className="ov-title">
              Your <em>groups</em>
            </h1>
          </div>

          {status === 'ready' ? (
            <OverviewStats summary={summary} />
          ) : status === 'loading' ? (
            <div className="ov-stats" aria-hidden="true">
              {[0, 1, 2].map((card) => (
                <div className="stat" key={card}>
                  <span className="skel" style={{ width: '55%', height: 10, marginBottom: 12 }} />
                  <span className="skel" style={{ width: '70%', height: 26 }} />
                </div>
              ))}
            </div>
          ) : null}
        </header>

        <section className="ledger" aria-label="Your groups" aria-busy={status === 'loading'}>
          <div className="toolbar">
            <label className="search">
              <span className="sr-only">Search groups</span>
              <Search size={16} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search groups or people…"
              />
            </label>

            <div className="toolbar-chips" role="group" aria-label="Filter groups">
              {FILTERS.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className="seg-chip"
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <label className="sort-wrap">
              <span className="sr-only">Sort groups</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                {SORTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <button type="button" className="btn btn-primary toolbar-new" onClick={openModal}>
              <Plus size={15} /> New group
            </button>
          </div>

          {stateContent}
        </section>
      </main>

      <button type="button" className="fab" onClick={openModal} aria-label="New group">
        <Plus size={16} /> New group
      </button>

      <NewGroupModal
        open={modalOpen}
        onClose={closeModal}
        onCreate={createGroup}
        selfName={selfName}
      />

      <Toast toast={toast} onUndo={handleUndo} />
    </div>
  );
}
