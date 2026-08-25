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
  bg: '#0B0B0D',
  board: '#000000',
  card: '#1A1A1D',
  cardAlt: '#212124',
  ink: '#F5F5F7',
  text: '#F5F5F7',
  textMuted: 'rgba(245,245,247,0.58)',
  textFaint: 'rgba(245,245,247,0.34)',
  border: 'rgba(245,245,247,0.10)',
  track: 'rgba(245,245,247,0.16)',
  lilac: '#2BC8DE',
  lilacSoft: 'rgba(43,200,222,0.16)',
  blush: '#F0797A',
  blushSoft: 'rgba(240,121,122,0.18)',
  apricot: '#C2571A',
  mint: '#6FD3A5',
  accent: '#F5F5F7',
  accentDark: '#2BC8DE',
  period: '#F0797A',
  periodSoft: 'rgba(240,121,122,0.20)',
  fertile: '#2BC8DE',
  fertileSoft: 'rgba(43,200,222,0.20)',
  amber: '#C2571A',
  predicted: 'rgba(240,121,122,0.16)',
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
