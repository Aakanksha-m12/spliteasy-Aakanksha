import { useEffect, useId, useRef, useState } from 'react';
import { Avatar } from './Avatar.jsx';
import { Check, ChevronDown } from './Icons.jsx';

/**
 * Styled, keyboard-friendly listbox used instead of a native <select>.
 * options: [{ value, label, person? }]
 */
export function SelectMenu({ options, value, onChange, labelledBy, id, placeholder = 'Select' }) {
  const [open, setOpen] = useState(false);
  const generatedId = useId();
  const buttonId = id ?? `${generatedId}-button`;
  const listId = `${generatedId}-list`;
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
  const [activeIndex, setActiveIndex] = useState(Math.max(0, selectedIndex));

  useEffect(() => {
    if (open) setActiveIndex(Math.max(0, selectedIndex));
    // Only reset the highlight when the menu opens or the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, value]);

  useEffect(() => {
    if (!open) return undefined;

    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  function choose(index) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((current) => {
        if (event.key === 'ArrowDown') return Math.min(options.length - 1, current + 1);
        return Math.max(0, current - 1);
      });
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open) choose(activeIndex);
      else setOpen(true);
      return;
    }

    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key === 'Home' && open) {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (event.key === 'End' && open) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
      return;
    }

    if (event.key === 'Tab' && open) setOpen(false);
  }

  return (
    <div className={`select-menu${open ? ' open' : ''}`} ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        id={buttonId}
        className="select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-option-${activeIndex}` : undefined}
        aria-labelledby={labelledBy}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={onKeyDown}
      >
        <span className="select-value">
          {selected?.person ? <Avatar person={selected.person} /> : null}
          <span>{selected?.label ?? placeholder}</span>
        </span>
        <span className="select-chevron" aria-hidden="true">
          <ChevronDown size={14} />
        </span>
      </button>

      {open ? (
        <ul className="select-list" id={listId} role="listbox" aria-labelledby={labelledBy}>
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <li key={option.value} role="none">
                <button
                  type="button"
                  id={`${listId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={-1}
                  className={`select-option${isActive ? ' active' : ''}${isSelected ? ' selected' : ''}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(index)}
                >
                  {option.person ? <Avatar person={option.person} /> : null}
                  <span className="select-option-label">{option.label}</span>
                  {isSelected ? (
                    <span className="select-check" aria-hidden="true">
                      <Check size={12} />
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
