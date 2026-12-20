/**
 * Three-colour palettes. Each palette is exactly three colours per theme:
 *   page   — the background
 *   ink    — text, borders and solid buttons
 *   accent — the one bright pop (links, hero, focus, chips)
 * Every other colour token in styles/palettes.css is a tint, shade or alpha
 * of those three. Cool pages get a warm accent; warm pages get a cool accent.
 */
export const PALETTES = [
  {
    id: 'forest',
    name: 'Forest',
    note: 'Creme · deep forest · rose / brass',
    colors: {
      light: { page: '#f4efe4', ink: '#1e3d2e', accent: '#a82854' },
      dark: { page: '#111814', ink: '#e7e2d2', accent: '#cfa96e' },
    },
  },
  {
    id: 'teal',
    name: 'Teal',
    note: 'Creme · deep teal · orange',
    colors: {
      light: { page: '#f5f0e2', ink: '#0f4a52', accent: '#a94a12' },
      dark: { page: '#0d1a1c', ink: '#e2ebe7', accent: '#dca56d' },
    },
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    note: 'Sand · terracotta · cobalt / clay',
    colors: {
      light: { page: '#ece1cb', ink: '#6b3419', accent: '#274a9e' },
      dark: { page: '#14161d', ink: '#e7e5da', accent: '#d8a47a' },
    },
  },
];

export const DEFAULT_PALETTE = 'forest';

export function isPaletteId(value) {
  return PALETTES.some((palette) => palette.id === value);
}

export function paletteById(id) {
  return PALETTES.find((palette) => palette.id === id) ?? PALETTES[0];
}

/** The three swatch colours of a palette for the active theme. */
export function paletteDots(palette, theme = 'light') {
  const { page, ink, accent } = palette.colors[theme === 'dark' ? 'dark' : 'light'];
  return [page, ink, accent];
}

/** Browser chrome colour for a palette + theme. */
export function paletteThemeColor(palette, theme = 'light') {
  return palette.colors[theme === 'dark' ? 'dark' : 'light'].page;
}
