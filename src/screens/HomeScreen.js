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
import { sp, radius, SUBJECT_CONFIG } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import {
  Card,
  PillButton,
  PrimaryButton,
  ProgressBar,
  SectionLabel,
} from '../components/UI';
import { useApp } from '../context/AppContext';
import { ALL_QUESTIONS, QUESTION_BANK } from '../data/questions';

const EXAMS = ['NEET', 'JEE', 'CUET', 'GATE', 'CAT'];

const MODES = [
  {
    id: 'full',
    label: 'Full Mock Test',
    desc: '180 min · All subjects · Real exam simulation',
    icon: 'school-outline',
  },
  {
    id: 'mini',
    label: 'Mini Mock',
    desc: '45 min · 24 questions · Quick readiness check',
    icon: 'flash-outline',
  },
  {
    id: 'subject',
    label: 'Subject Test',
    desc: '30 min · 8 questions · One subject focus',
    icon: 'book-outline',
  },
];

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const { history, profile, getERCS } = useApp();

  const [selectedExam, setSelectedExam]       = useState('NEET');
  const [selectedMode, setSelectedMode]       = useState('mini');
  const [selectedSubject, setSelectedSubject] = useState('Physics');

  const ercs     = getERCS();
  const lastTest = history[history.length - 1];

  const handleStart = () => {
    let questions;
    let timeLimit;
    if (selectedMode === 'subject') {
      questions = QUESTION_BANK[selectedSubject] || [];
      timeLimit = 30 * 60;
    } else if (selectedMode === 'mini') {
      questions = ALL_QUESTIONS.slice(0, 24);
      timeLimit = 45 * 60;
    } else {
      questions = ALL_QUESTIONS;
      timeLimit = 180 * 60;
    }
    navigation.navigate('Exam', {
      questions, timeLimit,
      exam: selectedExam,
      mode: selectedMode,
      subject: selectedSubject,
    });
  };

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <StatusBar barStyle={colors.textPrimary === '#0b0b0b' ? 'dark-content' : 'light-content'} />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={s.header}>
          <View>
            <Text style={[s.greeting, { color: colors.textPrimary }]}>
              Hello, {profile.name.split(' ')[0]} 👋
            </Text>
            <Text style={[s.subGreeting, { color: colors.textSecondary }]}>
              {profile.exam || profile.targetExam} preparation
            </Text>
          </View>
          <View style={[s.avatar, { backgroundColor: colors.accent }]}>
            <Text style={s.avatarText}>{profile.avatar}</Text>
          </View>
        </View>

        {/* ── ERCS Card ── */}
        {ercs ? (
          <View style={[s.ercsCard, { backgroundColor: colors.primary }]}>
            <View>
              <Text style={s.ercsLabel}>Readiness Score (ERCS)</Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
                <Text style={[s.ercsValue, { color: colors.bg }]}>{ercs}</Text>
                <Text style={[s.ercsMax, { color: colors.bg, opacity: 0.5 }]}>/900</Text>
              </View>
              <Text style={[s.ercsCategory, { color: colors.bg, opacity: 0.8 }]}>
                {ercs >= 800 ? 'Elite Candidate 🔥'
                  : ercs >= 700 ? 'Good Candidate ✅'
                  : ercs >= 600 ? 'Improving 📈'
                  : 'Needs Work 📚'}
              </Text>
            </View>
            <View style={s.ercsCircle}>
              <Text style={[s.ercsCircleText, { color: colors.bg }]}>
                {Math.round((ercs - 300) / 6)}%
              </Text>
              <Text style={[s.ercsCircleSub, { color: colors.bg, opacity: 0.6 }]}>
                ready
              </Text>
            </View>
          </View>
        ) : (
          <Card style={{ alignItems: 'center', paddingVertical: sp.xl, marginBottom: sp.md }}>
            <Ionicons name="analytics-outline" size={32} color={colors.accent} />
            <Text style={[s.welcomeTitle, { color: colors.textPrimary }]}>
              Build your readiness profile
            </Text>
            <Text style={[s.welcomeDesc, { color: colors.textSecondary }]}>
              Take your first test to unlock your ERCS score,
              score forecast, and behavioral insights.
            </Text>
          </Card>
        )}

        {/* ── Last Test ── */}
        {lastTest && (
          <Card style={{ marginBottom: sp.md }}>
            <SectionLabel>Last Attempt</SectionLabel>
            <View style={s.lastTestRow}>
              <View>
                <Text style={[s.lastTestTitle, { color: colors.textPrimary }]}>
                  {lastTest.exam} · {lastTest.mode}
                </Text>
                <Text style={[s.lastTestMeta, { color: colors.textSecondary }]}>
                  {lastTest.date} · {lastTest.correct}✓  {lastTest.wrong}✗
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[s.lastTestPct, {
                  color: lastTest.pct >= 60 ? colors.success
                    : lastTest.pct >= 40 ? colors.warning
                    : colors.danger,
                }]}>
                  {lastTest.pct}%
                </Text>
                <Text style={[s.lastTestScore, { color: colors.textMuted }]}>
                  {lastTest.score}/{lastTest.maxScore} marks
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* ── Exam Selector ── */}
        <SectionLabel style={{ marginTop: sp.sm }}>Select Exam</SectionLabel>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: sp.lg }}
          contentContainerStyle={{ paddingRight: sp.xl }}
        >
          {EXAMS.map(exam => (
            <PillButton
              key={exam}
              label={exam}
              active={selectedExam === exam}
              onPress={() => setSelectedExam(exam)}
            />
          ))}
        </ScrollView>

        {/* ── Mode Selector ── */}
        <SectionLabel>Test Mode</SectionLabel>
        <View style={{ marginBottom: sp.lg }}>
          {MODES.map(mode => (
            <TouchableOpacity
              key={mode.id}
              onPress={() => setSelectedMode(mode.id)}
              style={[
                s.modeCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: selectedMode === mode.id ? colors.accent : colors.border,
                  backgroundColor: selectedMode === mode.id ? colors.accent + '15' : colors.surface,
                },
              ]}
              activeOpacity={0.8}
            >
              <View style={[
                s.modeIcon,
                {
                  backgroundColor: selectedMode === mode.id ? colors.accent : colors.surfaceAlt,
                },
              ]}>
                <Ionicons
                  name={mode.icon}
                  size={20}
                  color={selectedMode === mode.id ? '#fff' : colors.textSecondary}
                />
              </View>
              <View style={{ flex: 1, marginLeft: sp.md }}>
                <Text style={[
                  s.modeLabel,
                  { color: selectedMode === mode.id ? colors.accent : colors.textPrimary },
                ]}>
                  {mode.label}
                </Text>
                <Text style={[s.modeDesc, { color: colors.textSecondary }]}>
                  {mode.desc}
                </Text>
              </View>
              {selectedMode === mode.id && (
                <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Subject Selector ── */}
        {selectedMode === 'subject' && (
          <View style={{ marginBottom: sp.lg }}>
            <SectionLabel>Subject</SectionLabel>
            <View style={{ flexDirection: 'row', gap: sp.sm }}>
              {Object.keys(QUESTION_BANK).map(subj => {
                const sc     = SUBJECT_CONFIG[subj];
                const active = selectedSubject === subj;
                return (
                  <TouchableOpacity
                    key={subj}
                    onPress={() => setSelectedSubject(subj)}
                    style={[
                      s.subjectBtn,
                      {
                        backgroundColor: active ? sc.bg : colors.surfaceAlt,
                        borderColor: active ? sc.color : colors.border,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text style={{
                      fontSize: 13,
                      fontWeight: active ? '600' : '400',
                      color: active ? sc.text : colors.textSecondary,
                    }}>
                      {subj}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* ── History ── */}
        {history.length > 1 && (
          <View style={{ marginBottom: sp.xl }}>
            <View style={s.historyHeader}>
              <SectionLabel style={{ marginBottom: 0 }}>Recent Attempts</SectionLabel>
              <TouchableOpacity onPress={() => navigation.navigate('Analytics')}>
                <Text style={[s.viewAll, { color: colors.accent }]}>View all →</Text>
              </TouchableOpacity>
            </View>
            {history.slice(-3).reverse().map(h => (
              <View key={h.id} style={[s.historyRow, { borderBottomColor: colors.border }]}>
                <View style={[s.historyDot, {
                  backgroundColor: h.pct >= 60 ? colors.success
                    : h.pct >= 40 ? colors.warning
                    : colors.danger,
                }]} />
                <Text style={[s.historyLabel, { color: colors.textSecondary }]} numberOfLines={1}>
                  {h.exam} · {h.mode} · {h.date}
                </Text>
                <Text style={[s.historyScore, { color: colors.textPrimary }]}>
                  {h.score}/{h.maxScore}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Start Button ── */}
        <PrimaryButton
          label={`Start ${
            selectedMode === 'full'    ? 'Full Mock' :
            selectedMode === 'mini'    ? 'Mini Mock' :
            selectedSubject + ' Test'
          } →`}
          onPress={handleStart}
          style={{ marginBottom: sp.xxxl }}
        />

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:           { flex: 1 },
  scroll:         { flex: 1 },
  content:        { padding: sp.xl },
  header:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: sp.xl },
  greeting:       { fontSize: 22, fontWeight: '700' },
  subGreeting:    { fontSize: 13, marginTop: 2 },
  avatar:         { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  avatarText:     { fontSize: 14, fontWeight: '700', color: '#fff' },
  ercsCard:       { borderRadius: radius.lg, padding: sp.lg, marginBottom: sp.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ercsLabel:      { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginBottom: 4 },
  ercsValue:      { fontSize: 36, fontWeight: '700' },
  ercsMax:        { fontSize: 16, marginBottom: 4 },
  ercsCategory:   { fontSize: 13, marginTop: 4 },
  ercsCircle:     { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  ercsCircleText: { fontSize: 18, fontWeight: '700' },
  ercsCircleSub:  { fontSize: 10 },
  welcomeTitle:   { fontSize: 16, fontWeight: '600', marginTop: sp.md, textAlign: 'center' },
  welcomeDesc:    { fontSize: 13, textAlign: 'center', marginTop: sp.sm, lineHeight: 20 },
  lastTestRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lastTestTitle:  { fontSize: 14, fontWeight: '500' },
  lastTestMeta:   { fontSize: 12, marginTop: 2 },
  lastTestPct:    { fontSize: 26, fontWeight: '700' },
  lastTestScore:  { fontSize: 11, marginTop: 2 },
  modeCard:       { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: sp.md, marginBottom: sp.sm, borderWidth: 1 },
  modeIcon:       { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  modeLabel:      { fontSize: 14, fontWeight: '600' },
  modeDesc:       { fontSize: 12, marginTop: 2 },
  subjectBtn:     { flex: 1, paddingVertical: sp.sm, borderRadius: radius.md, borderWidth: 1, alignItems: 'center' },
  historyHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: sp.sm },
  viewAll:        { fontSize: 12 },
  historyRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: sp.sm + 2, borderBottomWidth: 0.5, gap: sp.sm },
  historyDot:     { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  historyLabel:   { fontSize: 13, flex: 1 },
  historyScore:   { fontSize: 13, fontWeight: '500' },
});