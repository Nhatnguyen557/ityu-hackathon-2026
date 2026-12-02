/** Palette sampled from the user's reference image. */
export const PALETTE = {
  WHITE: '#FFFFFF',
  NAVY: '#21244D',
  INDIGO: '#4A26AB',
  ORCHID: '#9543A7',
  MAGENTA: '#E350A8',
} as const;

export type PaletteHex = (typeof PALETTE)[keyof typeof PALETTE];

export function withAlpha(hex: PaletteHex, alpha: number): string {
  const value = Number.parseInt(hex.slice(1), 16);
  const r = value >> 16;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const THEME_TOKENS = {
  bgPrimary: PALETTE.WHITE,
  pieceFills: [PALETTE.INDIGO, PALETTE.ORCHID, PALETTE.MAGENTA, PALETTE.WHITE, withAlpha(PALETTE.INDIGO, 0.78), withAlpha(PALETTE.ORCHID, 0.78)] as readonly string[],
} as const;

export const CSS_VAR_MAP: Record<string, string> = {
  '--bg-primary': PALETTE.WHITE,
  '--bg-elevated': withAlpha(PALETTE.WHITE, 0.3),
  '--bg-panel': withAlpha(PALETTE.WHITE, 0.18),
  '--bg-panel-hover': withAlpha(PALETTE.WHITE, 0.38),
  '--bg-canvas': PALETTE.WHITE,
  '--bg-sheet': withAlpha(PALETTE.WHITE, 0.18),
  '--bg-badge': withAlpha(PALETTE.INDIGO, 0.12),
  '--bg-error': withAlpha(PALETTE.MAGENTA, 0.12),
  '--bg-success': withAlpha(PALETTE.WHITE, 0.45),
  '--color-primary': PALETTE.INDIGO,
  '--color-highlight': PALETTE.ORCHID,
  '--color-bar': PALETTE.MAGENTA,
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
  '--accent-info': PALETTE.WHITE,
  '--grid-minor': withAlpha(PALETTE.NAVY, 0.06),
  '--grid-major': withAlpha(PALETTE.NAVY, 0.14),
  '--gap-stroke': withAlpha(PALETTE.ORCHID, 0.45),
  '--cut-laser': PALETTE.MAGENTA,
  '--shadow-soft': withAlpha(PALETTE.NAVY, 0.12),
  '--shadow-glow': withAlpha(PALETTE.ORCHID, 0.28),
};

export function applyThemeCssVars(root: HTMLElement = document.documentElement): void {
  for (const [key, value] of Object.entries(CSS_VAR_MAP)) {
    root.style.setProperty(key, value);
  }
}
