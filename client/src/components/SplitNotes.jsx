import { Glyph } from './Icons.jsx';

const NOTES = [
  { glyph: 'pizza', text: 'Dinner, cabs, groceries — one tab, split fairly.' },
  { glyph: 'car', text: 'Road trips and weekends away, without the group-chat maths.' },
  { glyph: 'bowl', text: 'Flatmates and hostel floors, settled in seconds.' },
];

/**
 * Three friendly lines that fade in and out on a 12s loop (4s each).
 * Decorative: the same ideas are already covered in the copy above.
 */
export function SplitNotes() {
  return (
    <ul className="notes" aria-hidden="true">
      {NOTES.map((note, index) => (
        <li key={note.text} style={{ '--n': index }}>
          <span className="notes-icon">
            <Glyph name={note.glyph} size={15} />
          </span>
          <span>{note.text}</span>
        </li>
      ))}
    </ul>
  );
}