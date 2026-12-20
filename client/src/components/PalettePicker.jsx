import { useEffect, useRef, useState } from 'react';
import { PALETTES, paletteById, paletteDots } from '../lib/palettes.js';
import { usePrefs } from '../lib/prefs.jsx';
import { Check, ChevronDown } from './Icons.jsx';

/** Three little colour dots — page, ink, accent — that preview a palette. */
function Dots({ colors }) {
  return (
    <span className="pal-dots" aria-hidden="true">
      {colors.map((color, index) => (
        <i key={`${color}-${index}`} style={{ background: color }} />
      ))}
    </span>
  );
}

/** Palette picker: a compact pill in the header that opens a list of palettes. */
export function PalettePicker() {
  const { theme, palette, setPalette } = usePrefs();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const current = paletteById(palette);

  useEffect(() => {
    if (!open) return undefined;

    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="palette" ref={rootRef}>
      <button
        type="button"
        className="palette-btn"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="palette-menu"
        title={`Colour palette: ${current.name}`}
        onClick={() => setOpen((value) => !value)}
      >
        <Dots colors={paletteDots(current, theme)} />
        <span className="palette-btn-label">Palette</span>
        <span className="palette-chev" aria-hidden="true">
          <ChevronDown size={12} />
        </span>
        <span className="sr-only">Colour palette: {current.name}</span>
      </button>

      {open ? (
        <div className="palette-menu" id="palette-menu" role="group" aria-label="Colour palette">
          <p className="palette-menu-title">Palette · three colours each</p>
          <div className="palette-grid">
            {PALETTES.map((item) => {
              const active = item.id === palette;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`palette-option${active ? ' active' : ''}`}
                  aria-pressed={active}
                  title={item.note}
                  onClick={() => {
                    setPalette(item.id);
                    setOpen(false);
                  }}
                >
                  <Dots colors={paletteDots(item, theme)} />
                  <span className="palette-option-text">
                    <span className="palette-option-name">{item.name}</span>
                    <span className="palette-option-note">{item.note}</span>
                  </span>
                  {active ? (
                    <span className="palette-check" aria-hidden="true">
                      <Check size={10} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
