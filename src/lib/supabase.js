import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL  = 'https://vrxxbsbmabekoawykbmk.supabase.co';
const SUPABASE_ANON = 'sb_publishable_8hzM1rOwxDnlN4KIz9seHQ_mb5uuZM-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    storage:            AsyncStorage,
    autoRefreshToken:   true,
    persistSession:     true,
    detectSessionInUrl: false,
  },
});