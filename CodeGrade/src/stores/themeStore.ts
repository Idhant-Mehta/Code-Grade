import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
  theme: Theme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const getSystemTheme = (): boolean => {
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
};

const applyTheme = (isDark: boolean) => {
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'system',
      isDark: getSystemTheme(),

      setTheme: (theme: Theme) => {
        let isDark: boolean;
        if (theme === 'system') {
          isDark = getSystemTheme();
        } else {
          isDark = theme === 'dark';
        }
        applyTheme(isDark);
        set({ theme, isDark });
      },

      toggleTheme: () => {
        const currentTheme = get().theme;
        const newTheme: Theme = currentTheme === 'dark' ? 'light' : 'dark';
        const isDark = newTheme === 'dark';
        applyTheme(isDark);
        set({ theme: newTheme, isDark });
      },
    }),
    {
      name: 'codegrade-theme',
      onRehydrateStorage: () => (state) => {
        if (state) {
          let isDark: boolean;
          if (state.theme === 'system') {
            isDark = getSystemTheme();
          } else {
            isDark = state.theme === 'dark';
          }
          applyTheme(isDark);
        }
      },
    }
  )
);

// Listen for system theme changes
if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const state = useThemeStore.getState();
    if (state.theme === 'system') {
      const isDark = e.matches;
      applyTheme(isDark);
      useThemeStore.setState({ isDark });
    }
  });
}
