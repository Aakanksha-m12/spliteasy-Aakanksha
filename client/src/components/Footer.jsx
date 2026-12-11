import { PALETTES } from '../lib/storage.js';
import { Lock } from './Icons.jsx';

export function Footer({ palette, onPalette }) {
  return (
    <footer className="foot">
      <span className="foot-left">
        <Lock /> Synced with the server
      </span>

      <div className="palettes" role="group" aria-label="Colour theme">
        {PALETTES.map((option) => {
          const active = option.id === palette;
          return (
            <button
              key={option.id}
              type="button"
              className={active ? 'pal active' : 'pal'}
              data-pal={option.id}
              aria-pressed={active}
              onClick={() => onPalette(option.id)}
            >
              <i /> {option.label}
            </button>
          );
        })}
      </div>
    </footer>
  );
}
