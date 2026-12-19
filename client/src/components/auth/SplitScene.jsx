const PEOPLE = [
  { name: 'Aman', share: '₹400' },
  { name: 'Riya', share: '₹400' },
  { name: 'Karan', share: '₹400' },
];

/**
 * Decorative loop: a ₹1,200 bill splits into three ₹400 coins that fly to
 * Aman, Riya and Karan, their chips pop, then "settled ✓" appears.
 * Pure CSS keyframes, one 7.6s cycle. aria-hidden: screen readers skip it.
 */
export function SplitScene() {
  return (
    <div className="scene" aria-hidden="true">
      <span className="scene-glyph g1">₹</span>
      <span className="scene-glyph g2">₹</span>

      <div className="scene-bill">
        <span className="scene-bill-tag">Total bill</span>
        <b>₹1,200</b>
        <span className="scene-bill-sub">dinner · snacks</span>
      </div>

      <div className="scene-coins">
        {PEOPLE.map((person, index) => (
          <span
            className="scene-coin"
            key={person.name}
            style={{ '--x': `${(index - 1) * 112}px`, '--d': `${index * 0.18}s` }}
          >
            {person.share}
          </span>
        ))}
      </div>

      <div className="scene-people">
        {PEOPLE.map((person, index) => (
          <div className="scene-person" key={person.name} style={{ '--p': index }}>
            <span className="scene-avatar">{person.name[0]}</span>
            <span className="scene-name">{person.name}</span>
            <span className="scene-share">{person.share}</span>
          </div>
        ))}
      </div>

      <span className="scene-settled">settled ✓</span>
    </div>
  );
}