import React, { createContext, useContext, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { mmkv } from '@/store/storage';
import { darkTheme, lightTheme, type AppTheme } from './theme';

type ThemeContextValue = { theme: AppTheme; toggleTheme: () => void };
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const THEME_KEY = 'cookly.theme.mode.v1';
export function ThemeProvider({ children }: PropsWithChildren) {
  const [isDark, setIsDark] = useState(() => mmkv.getString(THEME_KEY) === 'dark');
  const value = useMemo<ThemeContextValue>(() => ({
    theme: isDark ? darkTheme : lightTheme,
    toggleTheme: () => setIsDark(current => {
      const next = !current;
      mmkv.set(THEME_KEY, next ? 'dark' : 'light');
      return next;
    }),
  }), [isDark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme doit être utilisé dans ThemeProvider.');
  return value;
}
