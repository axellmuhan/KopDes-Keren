import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme } from './theme';

// Storage key — disimpan sebagai konstanta Kalau key ini perlu diubah, cukup ubah di satu tempat.
const THEME_STORAGE_KEY = '@kopdes_dark_mode';

// Buat Context
const ThemeContext = createContext();

// Provider
export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode]     = useState(false);
  const [isLoading, setIsLoading]   = useState(true);
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (stored !== null) {
          setDarkMode(stored === 'true');
        }
      } catch (error) {
        // Kalau gagal baca storage, fallback ke light mode
        console.warn('Gagal memuat preferensi tema:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadThemePreference();
  }, []);

  // useCallback — referensi fungsi stabil, tidak dibuat ulang setiap render. Aman dioper sebagai prop ke komponen child.
  const toggleDarkMode = useCallback(async () => {
    setDarkMode(prev => {
      const newValue = !prev;
      AsyncStorage.setItem(THEME_STORAGE_KEY, String(newValue));
      return newValue;
    });
  }, []);

  // useMemo — objek theme hanya dibuat ulang saat darkMode berubah. Bukan setiap kali ThemeProvider re-render karena sebab lain.
  const theme = useMemo(
    () => (darkMode ? darkTheme : lightTheme),
    [darkMode]
  );

  // useMemo — value object stabil. Tanpa ini, object baru dibuat setiap render dan memaksa semua consumer re-render.
  const value = useMemo(
    () => ({ darkMode, toggleDarkMode, theme, isLoading }),
    [darkMode, toggleDarkMode, theme, isLoading]
  );

  // Jangan render app sebelum preferensi selesai dimuat karena Ini mencegah flash of wrong theme (FOWT) saat app dibuka
  if (isLoading) return null;

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom Hook
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme() harus dipakai di dalam ThemeProvider');
  }
  return context;
}