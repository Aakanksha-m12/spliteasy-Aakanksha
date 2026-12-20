import { useEffect, useRef } from 'react';
import { ExpenseForm } from './ExpenseForm.jsx';
import { X } from './Icons.jsx';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Side drawer that holds the full "Add an expense" form.
 * Opened from the side toggle so the form stays on the same page and is
 * never buried under the expense list.
 */
export function ExpenseDrawer({ open, onClose, people, selfId, onAdd }) {
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawerRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const root = drawerRef.current;
      if (!root) return;
      const items = [...root.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
      if (!items.length) return;

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !root.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="drawer"
        id="expense-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-drawer-title"
        tabIndex={-1}
        ref={drawerRef}
      >
        <span className="drawer-grip" aria-hidden="true" />
        <div className="drawer-head">
          <div>
            <p className="drawer-eyebrow">New expense</p>
            <h2 className="drawer-title" id="expense-drawer-title">
              Add an expense
            </h2>
            <p className="drawer-sub">Split it evenly between whoever shared it.</p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close add expense"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <ExpenseForm
          people={people}
          selfId={selfId}
          onAdd={onAdd}
          onSaved={onClose}
          autoFocus
          showHeading={false}
        />
      </aside>
    </div>
  );
}
