import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import {
  loadProfile,
  saveProfile,
  saveTestResult,
  loadTestResults,
} from '../lib/db';

const AppContext = createContext(null);

const KEYS = {
  HISTORY:   '@examiq_history',
  PROFILE:   '@examiq_profile',
  ONBOARDED: '@examiq_onboarded',
};

const DEFAULT_PROFILE = {
  name:        'Your Name',
  targetExam:  'NEET',
  targetYear:  '2025',
  targetScore: '650',
  avatar:      'YN',
  exam:        'NEET',
};

export function AppProvider({ children }) {
  const [history, setHistory]           = useState([]);
  const [profile, setProfile]           = useState(DEFAULT_PROFILE);
  const [isLoaded, setIsLoaded]         = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [userId, setUserId]             = useState(null);

  // ── Load data on mount ──────────────────────────────────────
  useEffect(() => {
    initializeData();
  }, []);

  // Listen for auth changes — reload data when user logs in
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setUserId(session.user.id);
          await syncFromSupabase(session.user.id);
        } else {
          // User logged out — clear everything
          setUserId(null);
          setHistory([]);
          setProfile(DEFAULT_PROFILE);
          setHasOnboarded(false);
        }
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  const initializeData = async () => {
    try {
      // Check local storage first for instant load
      const [savedHistory, savedProfile, savedOnboarded] = await Promise.all([
        AsyncStorage.getItem(KEYS.HISTORY),
        AsyncStorage.getItem(KEYS.PROFILE),
        AsyncStorage.getItem(KEYS.ONBOARDED),
      ]);

      if (savedHistory) setHistory(JSON.parse(savedHistory));
      if (savedProfile) setProfile(JSON.parse(savedProfile));
      if (savedOnboarded) setHasOnboarded(true);
      else setHasOnboarded(false);

      // Then sync from Supabase if user is logged in
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUserId(session.user.id);
        await syncFromSupabase(session.user.id);
      }

    } catch (error) {
      console.log('Init error:', error);
    } finally {
      setIsLoaded(true);
    }
  };

  // Sync data from Supabase → local state
  const syncFromSupabase = async (uid) => {
    try {
      const [remoteProfile, remoteHistory] = await Promise.all([
        loadProfile(uid),
        loadTestResults(uid),
      ]);

      if (remoteProfile) {
        const mapped = {
          name:        remoteProfile.name,
          targetExam:  remoteProfile.target_exam,
          targetYear:  remoteProfile.target_year,
          targetScore: remoteProfile.target_score,
          avatar:      remoteProfile.avatar,
          exam:        remoteProfile.target_exam,
        };
        setProfile(mapped);
        setHasOnboarded(remoteProfile.has_onboarded || false);
        await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(mapped));
        if (remoteProfile.has_onboarded) {
          await AsyncStorage.setItem(KEYS.ONBOARDED, 'true');
        }
      }

      if (remoteHistory && remoteHistory.length > 0) {
        setHistory(remoteHistory);
        await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(remoteHistory));
      }

    } catch (error) {
      console.log('Sync error:', error);
    }
  };

  // ── Add result ──────────────────────────────────────────────
  const addResult = useCallback((result) => {
    const newEntry = {
      ...result,
      id: Date.now(),
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
      }),
    };

    setHistory(prev => {
      const updated = [...prev, newEntry];
      AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
      return updated;
    });

    // Save to Supabase if logged in
    if (userId) {
      saveTestResult(userId, result).catch(console.log);
    }
  }, [userId]);

  // ── Update profile ──────────────────────────────────────────
  const updateProfile = useCallback((updates) => {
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
      AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(updated));

      // Save to Supabase if logged in
      if (userId) {
        saveProfile(userId, updated).catch(console.log);
      }

      return updated;
    });
  }, [userId]);

  // ── Complete onboarding ─────────────────────────────────────
  const completeOnboarding = useCallback(async () => {
    try {
      await AsyncStorage.setItem(KEYS.ONBOARDED, 'true');
      setHasOnboarded(true);

      // Mark onboarded in Supabase too
      if (userId) {
        await saveProfile(userId, { ...profile, hasOnboarded: true });
      }
    } catch (error) {
      console.log('Onboarding save error:', error);
    }
  }, [userId, profile]);

  // ── Clear all data ──────────────────────────────────────────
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

  // ── ERCS score ──────────────────────────────────────────────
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
      userId,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);