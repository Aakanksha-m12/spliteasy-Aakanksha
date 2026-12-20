const SMALL_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'from',
  'in',
  'into',
  'nor',
  'of',
  'on',
  'or',
  'over',
  'per',
  'the',
  'to',
  'via',
  'vs',
]);

function capitalizeSegment(segment) {
  if (!segment) return segment;

  const lower = segment.toLocaleLowerCase('en-IN');
  const upper = segment.toLocaleUpperCase('en-IN');

  // Mixed-case words such as "McDonald" or "Thalassa" keep their shape.
  if (segment !== lower && segment !== upper) {
    return segment;
  }

  // Handles punctuation around a word, e.g. "(spa)" -> "(Spa)".
  return lower.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase('en-IN'));
}

function formatWord(word, index, total, smallWords) {
  if (!word) return word;

  const bare = word.replace(/[^\p{L}]/gu, '').toLocaleLowerCase('en-IN');
  if (smallWords && index > 0 && index < total - 1 && SMALL_WORDS.has(bare)) {
    return word.toLocaleLowerCase('en-IN');
  }

  return word
    .split(/([-'’])/)
    .map((part) => {
      if (!part || part === '-' || part === "'" || part === '’') return part;
      return capitalizeSegment(part);
    })
    .join('');
}

/**
 * Trim, collapse spaces and capitalise a title or group name.
 * Small joining words ("at", "of", "and") stay lowercase unless first/last.
 */
export function titleCase(value, { smallWords = true } = {}) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return '';

  const words = text.split(' ');
  return words
    .map((word, index) => formatWord(word, index, words.length, smallWords))
    .join(' ');
}

/** People's names: every word is capitalised, no small-word exceptions. */
export function capitalizeName(value) {
  return titleCase(value, { smallWords: false });
}
