export function Toast({ toast, onUndo }) {
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{toast.message}</span>
      {toast.undo ? (
        <button type="button" className="toast-action" onClick={onUndo}>
          Undo
        </button>
      ) : null}
    </div>
  );
}
