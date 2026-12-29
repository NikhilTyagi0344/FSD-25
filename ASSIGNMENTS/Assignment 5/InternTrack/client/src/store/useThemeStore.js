import { create } from 'zustand';

function applyThemeClass(darkMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (darkMode) root.classList.add('dark');
  else root.classList.remove('dark');
}

const initialDark =
  typeof localStorage !== 'undefined' && localStorage.getItem('interntrack_theme') === 'dark';
applyThemeClass(initialDark);

export const useThemeStore = create((set) => ({
  darkMode: initialDark,
  toggleTheme: () =>
    set((state) => {
      const next = !state.darkMode;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('interntrack_theme', next ? 'dark' : 'light');
      }
      applyThemeClass(next);
      return { darkMode: next };
    }),
}));
