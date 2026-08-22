import { createContext, useContext } from 'react';

export type ThemeName = 'light' | 'dark';

export const lightColors = {
  bg: '#F6F2FB',
  board: '#EFEAF6',
  card: '#FFFFFF',
  cardAlt: '#FAF7FE',
  ink: '#2E2440',
  text: '#2E2440',
  textMuted: 'rgba(46,36,64,0.56)',
  textFaint: 'rgba(46,36,64,0.34)',
  border: 'rgba(46,36,64,0.10)',
  track: 'rgba(46,36,64,0.08)',
  lilac: '#8E6FD8',
  lilacSoft: '#EDE6FB',
  blush: '#EE8AA8',
  blushSoft: '#FBE6EC',
  apricot: '#F0A177',
  mint: '#7FC5AB',
  accent: '#2E2440',
  accentDark: '#1F1932',
  period: '#EE8AA8',
  periodSoft: '#FBE6EC',
  fertile: '#8E6FD8',
  fertileSoft: '#EDE6FB',
  amber: '#F0A177',
  predicted: '#FBE6EC',
};

export const darkColors: typeof lightColors = {
  bg: '#151120',
  board: '#100D18',
  card: '#1E1929',
  cardAlt: '#241E31',
  ink: '#F2EDFA',
  text: '#F2EDFA',
  textMuted: 'rgba(242,237,250,0.60)',
  textFaint: 'rgba(242,237,250,0.36)',
  border: 'rgba(242,237,250,0.11)',
  track: 'rgba(242,237,250,0.10)',
  lilac: '#B79BF0',
  lilacSoft: 'rgba(183,155,240,0.18)',
  blush: '#F096B0',
  blushSoft: 'rgba(240,150,176,0.18)',
  apricot: '#F0A177',
  mint: '#8FD3B9',
  accent: '#F2EDFA',
  accentDark: '#B79BF0',
  period: '#F096B0',
  periodSoft: 'rgba(240,150,176,0.20)',
  fertile: '#B79BF0',
  fertileSoft: 'rgba(183,155,240,0.20)',
  amber: '#F0A177',
  predicted: 'rgba(240,150,176,0.18)',
};

export type Colors = typeof lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 28,
  pill: 999,
};

export type ThemeContextValue = {
  theme: ThemeName;
  colors: Colors;
  toggle: () => void;
  setTheme: (t: ThemeName) => void;
};

export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  colors: lightColors,
  toggle: () => {},
  setTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

// Back-compat named export used by older files that don't hook into context.
// Only safe for one-shot values (initial render). Prefer useTheme() in
// components so styles refresh when the user toggles theme.
export const colors = lightColors;
