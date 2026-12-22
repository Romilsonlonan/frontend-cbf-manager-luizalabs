'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

export type Theme = 'light' | 'dark' | 'purple' | 'blue' | 'green';

const THEME_CLASSES = ['theme-purple', 'theme-blue', 'theme-green'] as const;

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme && ['light', 'dark', 'purple', 'blue', 'green'].includes(savedTheme)) {
      setTheme(savedTheme);
    }

    localStorage.removeItem('navbarColor');
    localStorage.removeItem('sidebarColor');
    localStorage.removeItem('footerColor');
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;
    // Remove estilos inline legados que impediam os temas CSS de sobrescrever navbar/sidebar
    for (const prop of [
      '--navbar-bg',
      '--navbar-text-color',
      '--sidebar-bg',
      '--sidebar-text-color',
      '--footer-bg',
      '--footer-text-color',
    ]) {
      root.style.removeProperty(prop);
    }

    root.classList.remove('dark', ...THEME_CLASSES);

    if (theme !== 'light') {
      root.classList.add('dark');
    }
    if (theme === 'purple' || theme === 'blue' || theme === 'green') {
      root.classList.add(`theme-${theme}`);
    }

    root.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme, mounted]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
