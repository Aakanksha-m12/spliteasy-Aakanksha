import { useEffect, useId, useRef, useState } from 'react';
import { MoreHorizontal, Trash } from './Icons.jsx';

/** The quiet "⋯" menu beside the group title. Destructive actions live in here. */
export function GroupMenu({ groupName, onDelete }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const itemRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const timer = setTimeout(() => itemRef.current?.focus(), 0);

    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="gp-menu-wrap" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className="icon-btn gp-menu-btn"
        aria-label={`More actions for ${groupName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        title="Group actions"
        onClick={() => setOpen((current) => !current)}
      >
        <MoreHorizontal size={18} />
      </button>

      {open ? (
        <div className="gp-menu" id={menuId} role="menu" aria-label="Group actions">
          <button
            type="button"
            ref={itemRef}
            role="menuitem"
            className="gp-menu-item danger"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <Trash size={15} />
            Delete group
          </button>
        </div>
      ) : null}
    </div>
  );
}
