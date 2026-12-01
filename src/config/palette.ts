/**
 * Strict palette extracted from the reference image:
 * 5 swatch colors + white card background (#FFFFFF), with gradients built solely from these colors.
 */
export const PALETTE = {
  WHITE: '#FFFFFF',
  NAVY: '#21244D',
  INDIGO: '#4A26AB',
  ORCHID: '#9543A7',
  MAGENTA: '#E350A8',
  CYAN: '#B8E7EA',
} as const;

export type PaletteHex = (typeof PALETTE)[keyof typeof PALETTE];

/** Convert a palette hex color to an rgba() string with the given alpha [0..1]. */
export function withAlpha(hex: PaletteHex, alpha: number): string {
  const clean = hex.slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const THEME_TOKENS = {
  bgPrimary: PALETTE.WHITE,
  pieceFills: [
    PALETTE.INDIGO,
    PALETTE.ORCHID,
    PALETTE.MAGENTA,
    PALETTE.CYAN,
    withAlpha(PALETTE.INDIGO, 0.78),
    withAlpha(PALETTE.ORCHID, 0.78),
  ] as readonly string[],
} as const;

export const CSS_VAR_MAP: Record<string, string> = {
  '--bg-primary': PALETTE.WHITE,
  '--bg-elevated': `linear-gradient(135deg, ${withAlpha(PALETTE.CYAN, 0.3)}, ${withAlpha(PALETTE.INDIGO, 0.08)})`,
  '--bg-panel': `linear-gradient(160deg, ${withAlpha(PALETTE.CYAN, 0.18)}, ${withAlpha(PALETTE.ORCHID, 0.06)})`,
  '--bg-panel-hover': `linear-gradient(135deg, ${withAlpha(PALETTE.CYAN, 0.38)}, ${withAlpha(PALETTE.INDIGO, 0.12)})`,
  '--bg-canvas': PALETTE.WHITE,
  '--bg-sheet': `linear-gradient(135deg, ${withAlpha(PALETTE.CYAN, 0.18)}, ${withAlpha(PALETTE.INDIGO, 0.05)})`,
  '--bg-badge': withAlpha(PALETTE.INDIGO, 0.12),
  '--bg-error': withAlpha(PALETTE.MAGENTA, 0.12),
  '--bg-success': `linear-gradient(135deg, ${withAlpha(PALETTE.CYAN, 0.45)}, ${withAlpha(PALETTE.INDIGO, 0.12)})`,
  '--grad-primary': `linear-gradient(135deg, ${PALETTE.INDIGO}, ${PALETTE.ORCHID})`,
  '--grad-highlight': `linear-gradient(135deg, ${PALETTE.ORCHID}, ${PALETTE.MAGENTA})`,
  '--grad-bar': `linear-gradient(90deg, ${PALETTE.INDIGO}, ${PALETTE.ORCHID}, ${PALETTE.MAGENTA})`,
  '--text-primary': PALETTE.NAVY,
  '--text-secondary': withAlpha(PALETTE.NAVY, 0.8),
  '--text-muted': withAlpha(PALETTE.NAVY, 0.58),
  '--text-on-accent': PALETTE.WHITE,
  '--border-subtle': withAlpha(PALETTE.NAVY, 0.14),
  '--border-strong': withAlpha(PALETTE.INDIGO, 0.38),
  '--border-active': PALETTE.INDIGO,
  '--border-error': PALETTE.MAGENTA,
  '--accent-primary': PALETTE.INDIGO,
  '--accent-secondary': PALETTE.ORCHID,
  '--accent-highlight': PALETTE.MAGENTA,
  '--accent-info': PALETTE.CYAN,
  '--grid-minor': withAlpha(PALETTE.NAVY, 0.06),
  '--grid-major': withAlpha(PALETTE.NAVY, 0.14),
  '--gap-stroke': withAlpha(PALETTE.ORCHID, 0.45),
  '--cut-laser': PALETTE.MAGENTA,
  '--shadow-soft': withAlpha(PALETTE.NAVY, 0.12),
  '--shadow-glow': withAlpha(PALETTE.ORCHID, 0.28),
};

/** Apply palette CSS custom properties to the document root. */
export function applyThemeCssVars(root: HTMLElement = document.documentElement): void {
  for (const [key, value] of Object.entries(CSS_VAR_MAP)) {
    root.style.setProperty(key, value);
  }
}
