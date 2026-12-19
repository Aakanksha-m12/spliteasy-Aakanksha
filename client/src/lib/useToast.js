import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Small shared hook so GroupsPage and GroupPage don't both copy the
 * notify / undo / auto-dismiss logic that used to live in App.jsx.
 */
export function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const undoRef = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const notify = useCallback((message, undo = null) => {
    clearTimeout(timer.current);
    undoRef.current = undo;
    setToast({ message, undo: Boolean(undo), id: Date.now() });
    timer.current = setTimeout(
      () => {
        setToast(null);
        undoRef.current = null;
      },
      undo ? 6000 : 4000,
    );
  }, []);

  const handleUndo = useCallback(() => {
    const undo = undoRef.current;
    if (!undo) return;
    clearTimeout(timer.current);
    undoRef.current = null;
    undo();
    setToast(null);
  }, []);

  return { toast, notify, handleUndo };
}