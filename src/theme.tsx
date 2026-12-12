import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';

// KAYNET palette: navy, teal, mint. Amber only for streaks and XP.
const light = {
  mode: 'light' as 'light' | 'dark',
  bg: '#f4f7fa',
  surface: '#ffffff',
  surface2: '#eaf0f5',
  line: '#dfe6ee',
  ink: '#1c2733',
  inkSoft: '#4a5a70',
  primary: '#0a9a91',
  primaryDeep: '#05706a',
  onPrimary: '#ffffff',
  navy: '#003a6c',
  navyDeep: '#062456',
  hero: '#062456',
  onHero: '#ffffff',
  heroSoft: '#a9c4dd',
  good: '#0a8a80',
  goodSoft: '#dff4f1',
  bad: '#c24a1c',
  badSoft: '#fbe8df',
  amber: '#b5790a',
  amberSoft: '#fdf3e0',
  locked: '#c9d3de',
  lockedDeep: '#aab7c5',
  shadow: 'rgba(6,36,86,0.10)',
};
export type Theme = typeof light;

const dark: Theme = {
  mode: 'dark',
  bg: '#071a33',
  surface: '#0d2748',
  surface2: '#12305a',
  line: '#1e3a5f',
  ink: '#eaf2f6',
  inkSoft: '#9db1c4',
  primary: '#13b3a6',
  primaryDeep: '#0b7a72',
  onPrimary: '#03161f',
  navy: '#1a5a96',
  navyDeep: '#04132a',
  hero: '#0b2a52',
  onHero: '#ffffff',
  heroSoft: '#9db7d2',
  good: '#2cc4b4',
  goodSoft: '#0c3a40',
  bad: '#f08458',
  badSoft: '#3a2219',
  amber: '#e2a945',
  amberSoft: '#3a2c12',
  locked: '#2a4466',
  lockedDeep: '#1c3353',
  shadow: 'rgba(0,0,0,0.35)',
};

// One accent per unit, all from the KAYNET family plus its chart colors.
export const UNIT_COLORS = ['#038190', '#2f72c4', '#23619e', '#0a9a91', '#1f63b0', '#c24a1c', '#14806a', '#0f6f8a', '#2d5f99', '#1d4e8f'];
export const unitColor = (n: number) => UNIT_COLORS[(n - 1) % UNIT_COLORS.length];

export const F = {
  head: Platform.OS === 'web' ? 'Poppins, Inter, system-ui, sans-serif' : undefined,
  body: Platform.OS === 'web' ? 'Inter, system-ui, sans-serif' : undefined,
  mono: Platform.OS === 'web' ? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' : Platform.OS === 'ios' ? 'Menlo' : 'monospace',
};

function readWebTheme(): 'light' | 'dark' | null {
  if (typeof document === 'undefined') return null;
  const t = document.documentElement.dataset.theme;
  return t === 'dark' || t === 'light' ? t : null;
}

const Ctx = createContext<Theme>(light);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [forced, setForced] = useState<'light' | 'dark' | null>(readWebTheme);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof MutationObserver === 'undefined') return;
    const obs = new MutationObserver(() => setForced(readWebTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  const mode = forced ?? (system === 'dark' ? 'dark' : 'light');
  return <Ctx.Provider value={mode === 'dark' ? dark : light}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
