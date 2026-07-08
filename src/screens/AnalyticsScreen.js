import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sp, radius, SUBJECT_CONFIG } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { Card, SectionLabel, ProgressBar, GaugeRow } from '../components/UI';
import { useApp } from '../context/AppContext';

export default function AnalyticsScreen({ navigation }) {
  const { colors } = useTheme();
  const { history, profile, getERCS } = useApp();
  const ercs = getERCS();

  if (history.length === 0) {
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top']}>
        <View style={[s.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <View>
            <Text style={[s.headerTitle, { color: colors.textPrimary }]}>Analytics</Text>
            <Text style={[s.headerSub, { color: colors.textMuted }]}>{profile.name}</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Leaderboard')}
            style={[s.leaderboardBtn, { backgroundColor: colors.accentLight }]}
          >
            <Ionicons name="trophy-outline" size={16} color={colors.accent} />
            <Text style={[s.leaderboardBtnText, { color: colors.accent }]}>Leaderboard</Text>
          </TouchableOpacity>
        </View>
        <View style={s.emptyState}>
          <Ionicons name="bar-chart-outline" size={52} color={colors.textMuted} />
          <Text style={[s.emptyTitle, { color: colors.textPrimary }]}>No data yet</Text>
          <Text style={[s.emptyDesc, { color: colors.textSecondary }]}>
            Complete your first test to unlock your analytics, ERCS score, and readiness profile.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const avgPct = Math.round(history.reduce((s, h) => s + h.pct, 0) / history.length);
  const bestPct = Math.max(...history.map(h => h.pct));
  const worstPct = Math.min(...history.map(h => h.pct));
  const trend = history.length >= 2 ? history[history.length - 1].pct - history[history.length - 2].pct : 0;
  const totalAttempted = history.reduce((s, h) => s + h.correct + h.wrong, 0);
  const totalCorrect = history.reduce((s, h) => s + h.correct, 0);
  const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
  const projectedScore = Math.max(0, Math.min(720, Math.round(avgPct * 7.2)));
  const consistency = history.length >= 2 ? Math.max(0, 100 - (bestPct - worstPct)) : 50;

  const ercsColor =
    ercs >= 800 ? colors.success :
    ercs >= 700 ? colors.accent :
    ercs >= 600 ? colors.warning :
    colors.danger;

  const ercsLabel =
    ercs >= 800 ? 'Elite Candidate 🔥' :
    ercs >= 700 ? 'Good Candidate ✅' :
    ercs >= 600 ? 'Improving 📈' :
    'Needs Work 📚';

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <StatusBar barStyle={colors.bg === '#f5f5f4' ? 'dark-content' : 'light-content'} />

      <View style={[s.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[s.headerTitle, { color: colors.textPrimary }]}>Analytics</Text>
          <Text style={[s.headerSub, { color: colors.textMuted }]}>
            {profile.name} · {profile.targetExam}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('Leaderboard')}
          style={[s.leaderboardBtn, { backgroundColor: colors.accentLight }]}
        >
          <Ionicons name="trophy-outline" size={16} color={colors.accent} />
          <Text style={[s.leaderboardBtnText, { color: colors.accent }]}>Leaderboard</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        {/* ERCS Card */}
        <View style={[s.ercsCard, { backgroundColor: colors.surface, borderColor: ercsColor }]}>
          <View>
            <Text style={[s.ercsSmallLabel, { color: colors.textMuted }]}>Exam Readiness Credit Score</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Text style={[s.ercsValue, { color: ercsColor }]}>{ercs}</Text>
              <Text style={[s.ercsMax, { color: colors.textMuted }]}>/900</Text>
            </View>
            <Text style={[s.ercsLabel, { color: ercsColor }]}>{ercsLabel}</Text>
          </View>
          <View style={[s.ercsCircle, { borderColor: ercsColor }]}>
            <Text style={[s.ercsCircleText, { color: ercsColor }]}>
              {Math.round((ercs - 300) / 6)}%
            </Text>
            <Text style={[s.ercsCircleSub, { color: colors.textMuted }]}>ready</Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={s.statsGrid}>
          {[
            { label: 'Tests taken',  value: history.length,   color: colors.accent },
            { label: 'Avg accuracy', value: `${avgPct}%`,     color: avgPct >= 60 ? colors.success : avgPct >= 40 ? colors.warning : colors.danger },
            { label: 'Best score',   value: `${bestPct}%`,    color: colors.success },
            { label: 'Trend',        value: trend > 0 ? `+${trend}%` : `${trend}%`, color: trend > 0 ? colors.success : trend < 0 ? colors.danger : colors.textMuted },
          ].map(({ label, value, color }) => (
            <View key={label} style={[s.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[s.statLabel, { color: colors.textMuted }]}>{label}</Text>
              <Text style={[s.statValue, { color }]}>{value}</Text>
            </View>
          ))}
        </View>

        {/* Score History */}
        <Card>
          <SectionLabel>Score History</SectionLabel>
          {history.slice().reverse().map((h, i) => {
            const dotColor = h.pct >= 60 ? colors.success : h.pct >= 40 ? colors.warning : colors.danger;
            return (
              <View key={h.id} style={[s.historyRow, i < history.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: colors.border }]}>
                <View style={[s.historyDot, { backgroundColor: dotColor }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.historyTitle, { color: colors.textPrimary }]}>{h.exam} · {h.mode}</Text>
                  <Text style={[s.historyMeta, { color: colors.textMuted }]}>{h.date} · {h.correct}✓ {h.wrong}✗</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[s.historyPct, { color: dotColor }]}>{h.pct}%</Text>
                  <Text style={[s.historyScore, { color: colors.textMuted }]}>{h.score}/{h.maxScore}</Text>
                </View>
              </View>
            );
          })}
        </Card>

        {/* Score Trend */}
        {history.length >= 2 && (
          <Card>
            <SectionLabel>Score Trend</SectionLabel>
            <View style={s.trendChart}>
              {history.slice(-6).map((h, i) => {
                const barHeight = Math.max(8, (h.pct / 100) * 120);
                const barColor = h.pct >= 60 ? colors.success : h.pct >= 40 ? colors.warning : colors.danger;
                return (
                  <View key={h.id} style={s.trendBar}>
                    <Text style={[s.trendLabel, { color: colors.textMuted }]}>{h.pct}%</Text>
                    <View style={[s.trendBarTrack, { backgroundColor: colors.surfaceAlt }]}>
                      <View style={[s.trendBarFill, { height: barHeight, backgroundColor: barColor }]} />
                    </View>
                    <Text style={[s.trendIndex, { color: colors.textMuted }]}>T{i + 1}</Text>
                  </View>
                );
              })}
            </View>
          </Card>
        )}

        {/* Forecast */}
        <Card>
          <SectionLabel>Exam-Day Forecast (NEET /720)</SectionLabel>
          {[
            { label: 'Best case',   value: Math.min(720, projectedScore + 50), color: colors.success, note: 'If you peak on exam day' },
            { label: 'Most likely', value: projectedScore,                     color: colors.accent,  note: 'Based on current average' },
            { label: 'Worst case',  value: Math.max(0, projectedScore - 60),   color: colors.danger,  note: 'If you underperform' },
          ].map(({ label, value, color, note }) => (
            <View key={label} style={[s.forecastRow, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[s.forecastLabel, { color: colors.textPrimary }]}>{label}</Text>
                <Text style={[s.forecastNote, { color: colors.textMuted }]}>{note}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[s.forecastValue, { color }]}>{value}/720</Text>
                <Text style={[s.forecastPct, { color: colors.textMuted }]}>{Math.round(value / 7.2)}%</Text>
              </View>
            </View>
          ))}
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: sp.xs, marginTop: sp.md }}>
            <Ionicons name="information-circle-outline" size={14} color={colors.accent} />
            <Text style={[s.forecastInfo, { color: colors.accent }]}>
              Based on {history.length} test{history.length > 1 ? 's' : ''}. Accuracy improves after 5+ tests.
            </Text>
          </View>
        </Card>

        {/* Cognitive Profile */}
        <Card>
          <SectionLabel>Cognitive Profile (Inferred)</SectionLabel>
          <Text style={[s.cogNote, { color: colors.textMuted }]}>
            Inferred from test patterns — not clinical assessments.
          </Text>
          <GaugeRow label="Knowledge strength"  value={Math.min(99, avgPct)}                                    color={colors.accent} />
          <GaugeRow label="Consistency"          value={Math.min(99, Math.round(consistency))}                  color={colors.purple} />
          <GaugeRow label="Pressure accuracy"    value={Math.min(99, Math.round(avgPct * 0.85))}                color={colors.success} />
          <GaugeRow label="Overall accuracy"     value={Math.min(99, overallAccuracy)}                          color={colors.accent} />
          <GaugeRow label="Burnout risk"          value={Math.max(10, Math.min(90, 75 - Math.round(avgPct * 0.5)))} color={colors.warning} />
        </Card>

        {/* Success Probabilities */}
        <Card style={{ marginBottom: 40 }}>
          <SectionLabel>Success Probabilities</SectionLabel>
          {[
            { label: 'Clearing NEET cutoff',     value: Math.min(99, Math.round(avgPct * 1.4)), color: colors.success },
            { label: 'AIR under 50,000',          value: Math.min(99, Math.round(avgPct * 1.1)), color: colors.accent },
            { label: 'Govt medical seat (state)', value: Math.min(99, Math.round(avgPct * 0.9)), color: colors.purple },
            { label: 'AIR under 10,000',          value: Math.min(99, Math.round(avgPct * 0.4)), color: colors.warning },
          ].map(({ label, value, color }) => (
            <View key={label} style={{ marginBottom: sp.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: sp.xs }}>
                <Text style={[s.probLabel, { color: colors.textSecondary }]}>{label}</Text>
                <Text style={[s.probValue, { color }]}>{value}%</Text>
              </View>
              <ProgressBar value={value} max={100} color={color} height={5} />
            </View>
          ))}
        </Card>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:             { flex: 1 },
  header:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: sp.xl, paddingVertical: sp.lg, borderBottomWidth: 0.5 },
  headerTitle:      { fontSize: 20, fontWeight: '700' },
  headerSub:        { fontSize: 12, marginTop: 2 },
  leaderboardBtn:   { flexDirection: 'row', alignItems: 'center', gap: sp.xs, paddingHorizontal: sp.md, paddingVertical: sp.sm, borderRadius: radius.full },
  leaderboardBtnText: { fontSize: 13, fontWeight: '600' },
  emptyState:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: sp.xxxl },
  emptyTitle:       { fontSize: 18, fontWeight: '600', marginTop: sp.lg },
  emptyDesc:        { fontSize: 14, textAlign: 'center', marginTop: sp.sm, lineHeight: 22 },
  scroll:           { flex: 1 },
  content:          { padding: sp.xl },
  ercsCard:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: radius.lg, padding: sp.lg, borderWidth: 1.5, marginBottom: sp.md },
  ercsSmallLabel:   { fontSize: 11, marginBottom: 4 },
  ercsValue:        { fontSize: 38, fontWeight: '700' },
  ercsMax:          { fontSize: 16, marginBottom: 6 },
  ercsLabel:        { fontSize: 13, fontWeight: '500', marginTop: 4 },
  ercsCircle:       { width: 68, height: 68, borderRadius: 34, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  ercsCircleText:   { fontSize: 18, fontWeight: '700' },
  ercsCircleSub:    { fontSize: 10 },
  statsGrid:        { flexDirection: 'row', gap: sp.sm, marginBottom: sp.md, flexWrap: 'wrap' },
  statBox:          { backgroundColor: '#fff', borderRadius: radius.lg, padding: sp.md, borderWidth: 0.5, minWidth: '47%', flex: 1 },
  statLabel:        { fontSize: 11, marginBottom: 4 },
  statValue:        { fontSize: 20, fontWeight: '700' },
  historyRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: sp.md, gap: sp.sm },
  historyDot:       { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  historyTitle:     { fontSize: 13, fontWeight: '500' },
  historyMeta:      { fontSize: 11, marginTop: 1 },
  historyPct:       { fontSize: 16, fontWeight: '600' },
  historyScore:     { fontSize: 11 },
  trendChart:       { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 160, marginBottom: sp.md, paddingTop: sp.xl },
  trendBar:         { alignItems: 'center', flex: 1, gap: 4 },
  trendLabel:       { fontSize: 10, marginBottom: 2 },
  trendBarTrack:    { width: 28, height: 120, borderRadius: radius.sm, justifyContent: 'flex-end', overflow: 'hidden' },
  trendBarFill:     { width: '100%', borderRadius: radius.sm },
  trendIndex:       { fontSize: 10, marginTop: 4 },
  forecastRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: sp.sm + 2, borderBottomWidth: 0.5 },
  forecastLabel:    { fontSize: 14, fontWeight: '500' },
  forecastNote:     { fontSize: 11, marginTop: 2 },
  forecastValue:    { fontSize: 17, fontWeight: '600' },
  forecastPct:      { fontSize: 11 },
  forecastInfo:     { fontSize: 12, flex: 1, lineHeight: 18 },
  cogNote:          { fontSize: 12, marginBottom: sp.md, lineHeight: 18, fontStyle: 'italic' },
  probLabel:        { fontSize: 13 },
  probValue:        { fontSize: 13, fontWeight: '600' },
  avatar:           { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  avatarText:       { fontSize: 13, fontWeight: '700', color: '#fff' },
});