import React from 'react';
import { ThemeProvider } from './src/context/ThemeContext';
import { AuthProvider }  from './src/context/AuthContext';
import { AppProvider }   from './src/context/AppContext';
import AppNavigator      from './src/navigation/AppNavigator';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <AppNavigator />
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}