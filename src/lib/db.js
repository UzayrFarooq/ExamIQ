import { supabase } from './supabase';

// ─────────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────────

// Load profile from Supabase
export async function loadProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.log('Load profile error:', error);
    return null;
  }
  return data;
}

// Save profile to Supabase
export async function saveProfile(userId, profile) {
  const { error } = await supabase
    .from('profiles')
    .upsert({
      id:            userId,
      name:          profile.name,
      target_exam:   profile.targetExam,
      target_year:   profile.targetYear,
      target_score:  profile.targetScore,
      avatar:        profile.avatar,
      has_onboarded: profile.hasOnboarded || false,
      updated_at:    new Date().toISOString(),
    }, { onConflict: 'id' });

  if (error) console.log('Save profile error:', error);
}

// ─────────────────────────────────────────────────────────────────
// TEST RESULTS
// ─────────────────────────────────────────────────────────────────

// Save a test result to Supabase
export async function saveTestResult(userId, result) {
  const { error } = await supabase
    .from('test_results')
    .insert({
      user_id:       userId,
      exam:          result.exam,
      mode:          result.mode,
      subject:       result.subject || null,
      correct:       result.correct,
      wrong:         result.wrong,
      skipped:       result.skipped,
      score:         result.score,
      max_score:     result.maxScore,
      pct:           result.pct,
      total_seconds: result.totalSeconds,
    });

  if (error) console.log('Save result error:', error);
}

// Load all test results for this user
export async function loadTestResults(userId) {
  const { data, error } = await supabase
    .from('test_results')
    .select('*')
    .eq('user_id', userId)
    .order('taken_at', { ascending: true });

  if (error) {
    console.log('Load results error:', error);
    return [];
  }

  // Convert DB column names back to app format
  return (data || []).map(row => ({
    id:           row.id,
    exam:         row.exam,
    mode:         row.mode,
    subject:      row.subject,
    correct:      row.correct,
    wrong:        row.wrong,
    skipped:      row.skipped,
    score:        row.score,
    maxScore:     row.max_score,
    pct:          row.pct,
    totalSeconds: row.total_seconds,
    date: new Date(row.taken_at).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    }),
  }));
}

// ─────────────────────────────────────────────────────────────────
// LEADERBOARD
// Real data from all users
// ─────────────────────────────────────────────────────────────────
export async function fetchLeaderboard(userId) {
  const { data, error } = await supabase
    .from('test_results')
    .select(`
      user_id,
      score,
      pct,
      exam,
      profiles (name, avatar)
    `)
    .order('score', { ascending: false });

  if (error) {
    console.log('Leaderboard error:', error);
    return [];
  }

  // Keep only best score per user
  const seen = new Set();
  const leaderboard = [];

  for (const row of (data || [])) {
    if (!seen.has(row.user_id)) {
      seen.add(row.user_id);
      leaderboard.push({
        id:     row.user_id,
        name:   row.profiles?.name   || 'Student',
        avatar: row.profiles?.avatar || 'ST',
        score:  row.score,
        pct:    row.pct,
        exam:   row.exam,
        isMe:   row.user_id === userId,
      });
    }
  }

  return leaderboard;
}