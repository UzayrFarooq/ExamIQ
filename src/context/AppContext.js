import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [history, setHistory] = useState([]);

  const profile = {
    name: 'Aryan Kapoor',
    exam: 'NEET 2025',
    avatar: 'AK',
  };

  // Called after every test to save the result
  const addResult = useCallback((result) => {
    setHistory(prev => [
      ...prev,
      {
        ...result,
        id: Date.now(),
        date: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      },
    ]);
  }, []);

  // Computes ERCS score from all past tests
  // Range 300–900, like a credit score
  const getERCS = useCallback(() => {
    if (history.length === 0) return null;
    const avg = history.reduce((s, h) => s + h.pct, 0) / history.length;
    const scores = history.map(h => h.pct);
    const consistency = history.length >= 2
      ? Math.max(0, 100 - (Math.max(...scores) - Math.min(...scores)))
      : 50;
    return Math.min(900, Math.max(300,
      Math.round(300 + avg * 4 + consistency * 1.5 + history.length * 10)
    ));
  }, [history]);

  return (
    <AppContext.Provider value={{ history, addResult, profile, getERCS }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);