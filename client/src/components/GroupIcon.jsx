import { Briefcase, Gift, Glyph, Home, Mountain, Plane } from './Icons.jsx';

const RULES = [
  { re: /trip|goa|travel|tour|vacation|holiday|flight|manali|lonavala|beach/i, icon: Plane },
  { re: /flat|room|hostel|rent|home|house|apartment|\bpg\b/i, icon: Home },
  { re: /office|lunch|work|team|meeting|colleague/i, icon: Briefcase },
  { re: /weekend|trek|hill|cabin|camp|mountain|hike/i, icon: Mountain },
  { re: /gift|birthday|diwali|wedding|party|festival|anniversary|christmas/i, icon: Gift },
];

function DefaultIcon({ size = 18 }) {
  return <Glyph name="receipt" size={size} />;
}

function hashText(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function pickGroupIcon(name = '') {
  const rule = RULES.find((item) => item.re.test(name));
  return { icon: rule?.icon ?? DefaultIcon, tone: (hashText(name) % 6) + 1 };
}

/** Tinted tile with an icon guessed from the group's name. */
export function GroupIcon({ name, className = '' }) {
  const { icon: Icon, tone } = pickGroupIcon(name);
  return (
    <span className={`grow-tile tone-${tone}${className ? ` ${className}` : ''}`} aria-hidden="true">
      <Icon size={19} />
    </span>
  );
}
