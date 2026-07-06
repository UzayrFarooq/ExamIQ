// ─── Colors ────────────────────────────────────────────────────────
export const colors = {
  // Core
  primary: '#0b0b0b',
  accent: '#2a78d6',
  accentLight: '#e6f1fb',

  // Backgrounds
  bg: '#f5f5f4',
  surface: '#ffffff',
  surfaceAlt: '#f0efec',

  // Borders
  border: '#e2e0d8',

  // Text
  textPrimary: '#0b0b0b',
  textSecondary: '#52514e',
  textMuted: '#898781',

  // Semantic
  success: '#1baf7a',
  successBg: '#eaf3de',
  successText: '#3b6d11',
  successBorder: '#b6dfa0',

  warning: '#eda100',
  warningBg: '#faeeda',
  warningText: '#854f0b',
  warningBorder: '#f5d08a',

  danger: '#e34948',
  dangerBg: '#fcebeb',
  dangerText: '#a32d2d',
  dangerBorder: '#f5b8b8',

  purple: '#4a3aa7',
  purpleBg: '#eeedfe',
  purpleText: '#3c3489',
};

// ─── Subject colors ─────────────────────────────────────────────────
export const SUBJECT_CONFIG = {
  Physics:   { color: '#2a78d6', bg: '#e6f1fb', text: '#185fa5' },
  Chemistry: { color: '#eda100', bg: '#faeeda', text: '#854f0b' },
  Biology:   { color: '#639922', bg: '#eaf3de', text: '#3b6d11' },
};

// ─── Difficulty colors ───────────────────────────────────────────────
export const DIFF_COLOR = {
  easy:   '#1baf7a',
  medium: '#eda100',
  hard:   '#e34948',
};

// ─── Spacing ─────────────────────────────────────────────────────────
// Use these instead of raw numbers everywhere
export const sp = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  xxxl: 32,
};

// ─── Border radius ───────────────────────────────────────────────────
export const radius = {
  sm:   6,
  md:   8,
  lg:   12,
  xl:   16,
  full: 999,
};

// ─── Shadows ─────────────────────────────────────────────────────────
export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
  },
};