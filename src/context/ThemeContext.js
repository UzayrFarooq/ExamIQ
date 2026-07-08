import React, { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';
import { lightColors, darkColors } from '../utils/theme';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // 'system' = follow device setting
  // 'light'  = always light
  // 'dark'   = always dark
  const [themeMode, setThemeMode] = useState('system');

  // Detect device theme
  const deviceTheme = useColorScheme();

  // Resolve which theme to actually use
  const isDark =
    themeMode === 'dark' ? true :
    themeMode === 'light' ? false :
    deviceTheme === 'dark';

  const colors = isDark ? darkColors : lightColors;

  const toggleTheme = () => {
    setThemeMode(prev =>
      prev === 'system' ? 'dark' :
      prev === 'dark'   ? 'light' :
      'system'
    );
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

// Hook — use this in every screen instead of importing colors directly
// Usage: const { colors, isDark } = useTheme();
export const useTheme = () => useContext(ThemeContext);