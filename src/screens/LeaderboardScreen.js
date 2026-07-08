import React, { useState } from 'react';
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
import { sp, radius } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { Card, SectionLabel, ProgressBar } from '../components/UI';
import { useApp } from '../context/AppContext';

const MOCK_COMPETITORS = [
  { id: 'c1',  name: 'Priya Sharma',   avatar: 'PS', score: 641, pct: 89, tests: 34, exam: 'NEET', city: 'Delhi' },
  { id: 'c2',  name: 'Rohan Mehta',    avatar: 'RM', score: 628, pct: 87, tests: 28, exam: 'NEET', city: 'Mumbai' },
  { id: 'c3',  name: 'Ananya Singh',   avatar: 'AS', score: 612, pct: 85, tests: 41, exam: 'NEET', city: 'Bangalore' },
  { id: 'c4',  name: 'Karan Patel',    avatar: 'KP', score: 598, pct: 83, tests: 22, exam: 'NEET', city: 'Ahmedabad' },
  { id: 'c5',  name: 'Sneha Reddy',    avatar: 'SR', score: 576, pct: 80, tests: 38, exam: 'NEET', city: 'Hyderabad' },
  { id: 'c6',  name: 'Vikram Nair',    avatar: 'VN', score: 554, pct: 77, tests: 19, exam: 'NEET', city: 'Kochi' },
  { id: 'c7',  name: 'Meera Iyer',     avatar: 'MI', score: 540, pct: 75, tests: 45, exam: 'NEET', city: 'Chennai' },
  { id: 'c8',  name: 'Arjun Gupta',    avatar: 'AG', score: 518, pct: 72, tests: 16, exam: 'NEET', city: 'Jaipur' },
  { id: 'c9',  name: 'Pooja Verma',    avatar: 'PV', score: 504, pct: 70, tests: 31, exam: 'NEET', city: 'Pune' },
  { id: 'c10', name: 'Rahul Bose',     avatar: 'RB', score: 489, pct: 68, tests: 27, exam: 'NEET', city: 'Kolkata' },
  { id: 'c11', name: 'Divya Krishnan', avatar: 'DK', score: 475, pct: 66, tests: 33, exam: 'NEET', city: 'Bangalore' },
  { id: 'c12', name: 'Aditya Joshi',   avatar: 'AJ', score: 461, pct: 64, tests: 24, exam: 'NEET', city: 'Nagpur' },
  { id: 'c13', name: 'Lakshmi Rao',    avatar: 'LR', score: 446, pct: 62, tests: 18, exam: 'NEET', city: 'Vizag' },
  { id: 'c14', name: 'Nikhil Sharma',  avatar: 'NS', score: 432, pct: 60, tests: 29, exam: 'NEET', city: 'Lucknow' },
  { id: 'c15', name: 'Tanya Malhotra', avatar: 'TM', score: 418, pct: 58, tests: 21, exam: 'NEET', city: 'Chandigarh' },
];

function RankMedal({ rank }) {
  const { colors } = useTheme();
  if (rank === 1) return <Text style={{ fontSize: 20 }}>🥇</Text>;
  if (rank === 2) return <Text style={{ fontSize: 20 }}>🥈</Text>;
  if (rank === 3) return <Text style={{ fontSize: 20 }}>🥉</Text>;
  return (
    <View style={[r.numBox, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
      <Text style={[r.numText, { color: colors.textSecondary }]}>#{rank}</Text>
    </View>
  );
}
const r = StyleSheet.create({
  numBox: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', borderWidth: 0.5 },
  numText: { fontSize: 11, fontWeight: '700' },
});

function Podium({ entries }) {
  const { colors } = useTheme();
  if (entries.length < 3) return null;
  const order   = [entries[1], entries[0], entries[2]];
  const heights = [80, 110, 60];
  const bgs     = ['#c0c0c0', '#FFD700', '#cd7f32'];
  return (
    <View style={pod.container}>
      {order.map((entry, i) => (
        <View key={entry.id} style={pod.slot}>
          <View style={[pod.avatar, i === 1 && { width: 52, height: 52, borderRadius: 26 }, { backgroundColor: colors.accent }]}>
            <Text style={[pod.avatarText, i === 1 && { fontSize: 18 }]}>{entry.avatar}</Text>
          </View>
          <Text style={[pod.name, { color: colors.textPrimary }]} numberOfLines={1}>{entry.name.split(' ')[0]}</Text>
          <Text style={[pod.score, { color: colors.textSecondary }]}>{entry.score}</Text>
          <View style={[pod.block, { height: heights[i], backgroundColor: bgs[i] }]}>
            <Text style={pod.rankNum}>{i === 0 ? '2' : i === 1 ? '1' : '3'}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
const pod = StyleSheet.create({
  container:  { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: sp.xl, paddingTop: sp.xl, marginBottom: sp.xl, gap: sp.sm },
  slot:       { flex: 1, alignItems: 'center' },
  avatar:     { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: sp.xs, borderWidth: 2, borderColor: '#fff' },
  avatarText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  name:       { fontSize: 12, fontWeight: '600', marginBottom: 2 },
  score:      { fontSize: 11, marginBottom: sp.xs },
  block:      { width: '100%', borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  rankNum:    { fontSize: 22, fontWeight: '700', color: '#fff' },
});

function LeaderboardRow({ entry, rank, isMe }) {
  const { colors } = useTheme();
  return (
    <View style={[row.container, { backgroundColor: isMe ? colors.accentLight : colors.surface, borderBottomColor: colors.border }, isMe && { borderLeftWidth: 3, borderLeftColor: colors.accent }]}>
      <View style={row.rankCol}><RankMedal rank={rank} /></View>
      <View style={[row.avatar, { backgroundColor: isMe ? colors.accent : colors.surfaceAlt, borderColor: colors.border }]}>
        <Text style={[row.avatarText, { color: isMe ? '#fff' : colors.textSecondary }]}>{entry.avatar}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: sp.sm }}>
          <Text style={[row.name, { color: isMe ? colors.accent : colors.textPrimary }]}>{entry.name}</Text>
          {isMe && <View style={[row.youBadge, { backgroundColor: colors.accent }]}><Text style={row.youBadgeText}>You</Text></View>}
        </View>
        <Text style={[row.meta, { color: colors.textMuted }]}>{entry.city} · {entry.tests} tests</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[row.score, { color: entry.pct >= 80 ? colors.success : entry.pct >= 60 ? colors.warning : colors.danger }]}>{entry.score}</Text>
        <Text style={[row.pct, { color: colors.textMuted }]}>{entry.pct}%</Text>
      </View>
    </View>
  );
}
const row = StyleSheet.create({
  container:    { flexDirection: 'row', alignItems: 'center', paddingVertical: sp.md, paddingHorizontal: sp.lg, borderBottomWidth: 0.5, gap: sp.sm },
  rankCol:      { width: 36, alignItems: 'center' },
  avatar:       { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  avatarText:   { fontSize: 12, fontWeight: '700' },
  name:         { fontSize: 14, fontWeight: '500' },
  meta:         { fontSize: 11, marginTop: 1 },
  score:        { fontSize: 16, fontWeight: '700' },
  pct:          { fontSize: 11 },
  youBadge:     { borderRadius: radius.full, paddingHorizontal: 6, paddingVertical: 1 },
  youBadgeText: { fontSize: 10, fontWeight: '700', color: '#fff' },
});

export default function LeaderboardScreen({ navigation }) {
  const { colors } = useTheme();
  const { history, profile } = useApp();
  const [activeFilter, setActiveFilter] = useState('All');
  const FILTERS = ['All', 'NEET', 'JEE', 'CUET'];

  const myBestTest = history.length > 0 ? history.reduce((best, h) => h.score > best.score ? h : best, history[0]) : null;
  const myEntry = myBestTest ? { id: 'me', name: profile.name, avatar: profile.avatar, score: myBestTest.score, pct: myBestTest.pct, tests: history.length, exam: myBestTest.exam, city: 'You' } : null;
  const allEntries = myEntry ? [...MOCK_COMPETITORS, myEntry] : [...MOCK_COMPETITORS];
  const filtered   = activeFilter === 'All' ? allEntries : allEntries.filter(e => e.exam === activeFilter);
  const sorted     = [...filtered].sort((a, b) => b.score - a.score);
  const myRank     = myEntry ? sorted.findIndex(e => e.id === 'me') + 1 : null;
  const myAvgPct   = history.length > 0 ? Math.round(history.reduce((s, h) => s + h.pct, 0) / history.length) : 0;
  const myPercentile = myRank ? Math.round(((sorted.length - myRank) / sorted.length) * 100) : null;
  const top3 = sorted.slice(0, 3);

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <StatusBar barStyle={colors.bg === '#f5f5f4' ? 'dark-content' : 'light-content'} />

      <View style={[s.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[s.headerTitle, { color: colors.textPrimary }]}>Leaderboard</Text>
        <View style={[s.headerBadge, { backgroundColor: colors.accentLight }]}>
          <Ionicons name="people-outline" size={14} color={colors.accent} />
          <Text style={[s.headerBadgeText, { color: colors.accent }]}>{sorted.length} students</Text>
        </View>
      </View>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        {myRank ? (
          <View style={[s.myRankCard, { backgroundColor: colors.primary }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.myRankLabel}>Your Current Rank</Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: sp.xs }}>
                <Text style={[s.myRankNum, { color: colors.bg }]}>#{myRank}</Text>
                <Text style={[s.myRankTotal, { color: colors.bg, opacity: 0.5 }]}>of {sorted.length}</Text>
              </View>
              <Text style={[s.myRankSub, { color: colors.bg, opacity: 0.7 }]}>Top {myPercentile}% · {myAvgPct}% avg accuracy</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={s.myRankScore}>{myBestTest?.score}</Text>
              <Text style={[s.myRankScoreLabel, { color: colors.bg, opacity: 0.6 }]}>best score</Text>
            </View>
          </View>
        ) : (
          <View style={[s.noRankCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="trophy-outline" size={28} color={colors.textMuted} />
            <View style={{ flex: 1, marginLeft: sp.md }}>
              <Text style={[s.noRankTitle, { color: colors.textPrimary }]}>Take a test to get ranked</Text>
              <Text style={[s.noRankSub, { color: colors.textSecondary }]}>Complete at least one mock test to appear on the leaderboard</Text>
            </View>
          </View>
        )}

        <View style={[s.podiumSection, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <SectionLabel style={{ paddingHorizontal: sp.xl, marginBottom: 0 }}>Top 3</SectionLabel>
          <Podium entries={top3} />
        </View>

        <View style={[s.filterBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter(f)}
              style={[s.filterBtn, { borderColor: colors.border, backgroundColor: activeFilter === f ? colors.primary : 'transparent' }]}
              activeOpacity={0.8}
            >
              <Text style={[s.filterText, { color: activeFilter === f ? colors.bg : colors.textSecondary }, activeFilter === f && { fontWeight: '600' }]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[s.listSection, { backgroundColor: colors.surface }]}>
          <View style={[s.listHeader, { backgroundColor: colors.surfaceAlt, borderBottomColor: colors.border }]}>
            <Text style={[s.listHeaderText, { color: colors.textMuted, width: 36 }]}>#</Text>
            <Text style={[s.listHeaderText, { color: colors.textMuted, flex: 1, marginLeft: 40 }]}>Student</Text>
            <Text style={[s.listHeaderText, { color: colors.textMuted }]}>Score</Text>
          </View>
          {sorted.map((entry, i) => (
            <LeaderboardRow key={entry.id} entry={entry} rank={i + 1} isMe={entry.id === 'me'} />
          ))}
        </View>

        <View style={{ padding: sp.xl }}>
          <Card>
            <SectionLabel>Score Distribution</SectionLabel>
            {[
              { label: '600+',      range: [600, 720], color: colors.success },
              { label: '500–599',   range: [500, 600], color: colors.accent },
              { label: '400–499',   range: [400, 500], color: colors.warning },
              { label: 'Below 400', range: [0,   400], color: colors.danger },
            ].map(({ label, range, color }) => {
              const count = sorted.filter(e => e.score >= range[0] && e.score < range[1]).length;
              const pct   = Math.round((count / sorted.length) * 100);
              return (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: sp.md }}>
                  <Text style={[s.distLabel, { color: colors.textSecondary }]}>{label}</Text>
                  <View style={{ flex: 1, marginHorizontal: sp.md }}>
                    <ProgressBar value={count} max={sorted.length} color={color} height={5} />
                  </View>
                  <Text style={[s.distValue, { color: colors.textPrimary }]}>{count} ({pct}%)</Text>
                </View>
              );
            })}
          </Card>

          <View style={s.factsRow}>
            {[
              { icon: 'trending-up-outline', label: 'Top score', value: Math.max(...sorted.map(e => e.score)), color: colors.success },
              { icon: 'stats-chart-outline', label: 'Avg score', value: Math.round(sorted.reduce((s, e) => s + e.score, 0) / sorted.length), color: colors.accent },
              { icon: 'people-outline',      label: 'Students',  value: sorted.length, color: colors.purple },
            ].map(({ icon, label, value, color }) => (
              <View key={label} style={[s.factBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Ionicons name={icon} size={20} color={color} />
                <Text style={[s.factValue, { color }]}>{value}</Text>
                <Text style={[s.factLabel, { color: colors.textMuted }]}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:             { flex: 1 },
  header:           { flexDirection: 'row', alignItems: 'center', paddingHorizontal: sp.lg, paddingVertical: sp.lg, borderBottomWidth: 0.5, gap: sp.md },
  backBtn:          { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle:      { fontSize: 20, fontWeight: '700', flex: 1 },
  headerBadge:      { flexDirection: 'row', alignItems: 'center', gap: sp.xs, paddingHorizontal: sp.md, paddingVertical: sp.xs, borderRadius: radius.full },
  headerBadgeText:  { fontSize: 12, fontWeight: '500' },
  scroll:           { flex: 1 },
  myRankCard:       { flexDirection: 'row', alignItems: 'center', margin: sp.xl, padding: sp.lg, borderRadius: radius.lg },
  myRankLabel:      { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  myRankNum:        { fontSize: 36, fontWeight: '700' },
  myRankTotal:      { fontSize: 16, marginBottom: 4 },
  myRankSub:        { fontSize: 12, marginTop: 4 },
  myRankScore:      { fontSize: 32, fontWeight: '700', color: '#FFD700' },
  myRankScoreLabel: { fontSize: 11, marginTop: 2 },
  noRankCard:       { flexDirection: 'row', alignItems: 'center', margin: sp.xl, padding: sp.lg, borderRadius: radius.lg, borderWidth: 1 },
  noRankTitle:      { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  noRankSub:        { fontSize: 12, lineHeight: 18 },
  podiumSection:    { paddingTop: sp.lg, paddingBottom: sp.md, borderBottomWidth: 0.5 },
  filterBar:        { flexDirection: 'row', gap: sp.sm, padding: sp.md, paddingHorizontal: sp.xl, borderBottomWidth: 0.5, marginTop: sp.md },
  filterBtn:        { paddingHorizontal: sp.lg, paddingVertical: sp.sm - 2, borderRadius: radius.full, borderWidth: 1 },
  filterText:       { fontSize: 13 },
  listSection:      { marginTop: sp.md },
  listHeader:       { flexDirection: 'row', alignItems: 'center', paddingHorizontal: sp.lg, paddingVertical: sp.sm, borderBottomWidth: 0.5 },
  listHeaderText:   { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  distLabel:        { fontSize: 12, width: 70 },
  distValue:        { fontSize: 12, fontWeight: '500', minWidth: 60, textAlign: 'right' },
  factsRow:         { flexDirection: 'row', gap: sp.sm, marginTop: sp.md },
  factBox:          { flex: 1, borderRadius: radius.lg, padding: sp.md, alignItems: 'center', gap: sp.xs, borderWidth: 0.5 },
  factValue:        { fontSize: 20, fontWeight: '700' },
  factLabel:        { fontSize: 11, textAlign: 'center' },
});