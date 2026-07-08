import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext(null);

// ─────────────────────────────────────────────────────────────────
// STORAGE KEYS
// One key per piece of data we want to persist
// ─────────────────────────────────────────────────────────────────
const KEYS = {
  HISTORY:    '@examiq_history',
  PROFILE:    '@examiq_profile',
  ONBOARDED:  '@examiq_onboarded',
};

// ─────────────────────────────────────────────────────────────────
// DEFAULT PROFILE
// Used when app is opened for the first time
// ─────────────────────────────────────────────────────────────────
const DEFAULT_PROFILE = {
  name:        'Your Name',
  targetExam:  'NEET',
  targetYear:  '2025',
  targetScore: '650',
  avatar:      'YN',
  exam:        'NEET',
};

export function AppProvider({ children }) {
  const [history, setHistory]   = useState([]);
  const [profile, setProfile]   = useState(DEFAULT_PROFILE);

  // Track whether we've finished loading from storage
  // We don't render children until this is true
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  // ── Load saved data when app opens ─────────────────────────
  // Runs once on mount
  useEffect(() => {
    loadFromStorage();
  }, []);

  const completeOnboarding = useCallback(async () => {
    try {
      await AsyncStorage.setItem(KEYS.ONBOARDED, 'true');
      setHasOnboarded(true);
    } catch (error) {
      console.log('Onboarding save error:', error);
    }
  }, []);

const loadFromStorage = async () => {
    try {
      const [savedHistory, savedProfile, savedOnboarded] = await Promise.all([
        AsyncStorage.getItem(KEYS.HISTORY),
        AsyncStorage.getItem(KEYS.PROFILE),
        AsyncStorage.getItem(KEYS.ONBOARDED),
      ]);

      if (savedHistory)   setHistory(JSON.parse(savedHistory));
      if (savedProfile)   setProfile(JSON.parse(savedProfile));
      if (savedOnboarded) setHasOnboarded(true);

    } catch (error) {
      console.log('Storage load error:', error);
    } finally {
      setIsLoaded(true);
    }
  };

  // ── Save history to storage ───────────────────────────────
  const saveHistory = async (newHistory) => {
    try {
      await AsyncStorage.setItem(
        KEYS.HISTORY,
        JSON.stringify(newHistory)
      );
    } catch (error) {
      console.log('History save error:', error);
    }
  };

  // ── Save profile to storage ───────────────────────────────
  const saveProfile = async (newProfile) => {
    try {
      await AsyncStorage.setItem(
        KEYS.PROFILE,
        JSON.stringify(newProfile)
      );
    } catch (error) {
      console.log('Profile save error:', error);
    }
  };

  // ── Add a test result ─────────────────────────────────────
  const addResult = useCallback((result) => {
    const newEntry = {
      ...result,
      id: Date.now(),
      date: new Date().toLocaleDateString('en-IN', {
        day:   'numeric',
        month: 'short',
        year:  'numeric',
      }),
    };

    setHistory(prev => {
      const updated = [...prev, newEntry];
      // Save to storage every time a new result is added
      saveHistory(updated);
      return updated;
    });
  }, []);

  // ── Update profile ────────────────────────────────────────
  const updateProfile = useCallback((updates) => {
    // Auto generate avatar initials from name
    const initials = updates.name
      .trim()
      .split(' ')
      .map(w => w[0]?.toUpperCase() || '')
      .slice(0, 2)
      .join('');

    setProfile(prev => {
      const updated = {
        ...prev,
        ...updates,
        avatar: initials || prev.avatar,
        exam:   updates.targetExam || prev.targetExam,
      };
      // Save to storage every time profile changes
      saveProfile(updated);
      return updated;
    });
  }, []);

  // ── Clear all data (useful for testing / reset) ───────────
const clearAllData = useCallback(async () => {
    try {
      await AsyncStorage.multiRemove([
        KEYS.HISTORY,
        KEYS.PROFILE,
        KEYS.ONBOARDED,
      ]);
      setHistory([]);
      setProfile(DEFAULT_PROFILE);
      setHasOnboarded(false);
    } catch (error) {
      console.log('Clear data error:', error);
    }
  }, []);

  // ── Compute ERCS score ────────────────────────────────────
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

  // ── Don't render anything until storage is loaded ────────
  // This prevents a flash of empty state on every app open
  if (!isLoaded) return null;

  return (
    <AppContext.Provider value={{
      history,
      addResult,
      profile,
      updateProfile,
      clearAllData,
      completeOnboarding,
      hasOnboarded,
      getERCS,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);