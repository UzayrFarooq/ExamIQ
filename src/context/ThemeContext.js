import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors } from '../utils/theme';

const ThemeContext = createContext(null);

const THEME_KEY = '@examiq_theme_mode';

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState('system');
  const deviceTheme = useColorScheme();

  // Load saved theme on app start
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then(saved => {
      if (saved) setThemeMode(saved);
    });
  }, []);

  // Resolve which theme to actually use
  const isDark =
    themeMode === 'dark'   ? true  :
    themeMode === 'light'  ? false :
    deviceTheme === 'dark';

  const colors = isDark ? darkColors : lightColors;

  const toggleTheme = async () => {
    const next =
      themeMode === 'system' ? 'dark'   :
      themeMode === 'dark'   ? 'light'  :
      'system';

    setThemeMode(next);

    // Save to AsyncStorage so it persists
    try {
      await AsyncStorage.setItem(THEME_KEY, next);
    } catch (e) {
      console.log('Theme save error:', e);
    }
  };

  return (
    <ThemeContext.Provider value={{
      colors,
      isDark,
      themeMode,
      toggleTheme,
      setThemeMode,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);