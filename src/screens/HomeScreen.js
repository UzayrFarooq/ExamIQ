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
import { colors, sp, radius, SUBJECT_CONFIG } from '../utils/theme';
import {
  Card,
  PillButton,
  PrimaryButton,
  ProgressBar,
  SectionLabel,
} from '../components/UI';
import { useApp } from '../context/AppContext';
import { ALL_QUESTIONS, QUESTION_BANK } from '../data/questions';

// ── Constants ──────────────────────────────────────────────────────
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

// ── Component ──────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const { history, profile, getERCS } = useApp();

  const [selectedExam, setSelectedExam] = useState('NEET');
  const [selectedMode, setSelectedMode] = useState('mini');
  const [selectedSubject, setSelectedSubject] = useState('Physics');

  const ercs = getERCS();
  const lastTest = history[history.length - 1];

  // Build the question set based on mode
  const handleStart = () => {
    let questions;
    let timeLimit;

    if (selectedMode === 'subject') {
      questions = QUESTION_BANK[selectedSubject] || [];
      timeLimit = 30 * 60; // 30 minutes
    } else if (selectedMode === 'mini') {
      questions = ALL_QUESTIONS.slice(0, 24);
      timeLimit = 45 * 60; // 45 minutes
    } else {
      questions = ALL_QUESTIONS;
      timeLimit = 180 * 60; // 180 minutes
    }

    navigation.navigate('Exam', {
      questions,
      timeLimit,
      exam: selectedExam,
      mode: selectedMode,
      subject: selectedSubject,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bg} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              Hello, {profile.name.split(' ')[0]} 👋
            </Text>
            <Text style={styles.subGreeting}>
              {profile.exam} preparation
            </Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.avatar}</Text>
          </View>
        </View>

        {/* ── ERCS Score Card (shows after first test) ── */}
        {ercs ? (
          <View style={styles.ercsCard}>
            <View>
              <Text style={styles.ercsLabel}>
                Readiness Score (ERCS)
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
                <Text style={styles.ercsValue}>{ercs}</Text>
                <Text style={styles.ercsMax}>/900</Text>
              </View>
              <Text style={styles.ercsCategory}>
                {ercs >= 800 ? 'Elite Candidate 🔥'
                  : ercs >= 700 ? 'Good Candidate ✅'
                  : ercs >= 600 ? 'Improving 📈'
                  : 'Needs Work 📚'}
              </Text>
            </View>
            <View style={styles.ercsCircle}>
              <Text style={styles.ercsCircleText}>
                {Math.round((ercs - 300) / 6)}%
              </Text>
              <Text style={styles.ercsCircleSub}>ready</Text>
            </View>
          </View>
        ) : (
          // Welcome card before first test
          <Card style={styles.welcomeCard}>
            <Ionicons
              name="analytics-outline"
              size={32}
              color={colors.accent}
            />
            <Text style={styles.welcomeTitle}>
              Build your readiness profile
            </Text>
            <Text style={styles.welcomeDesc}>
              Take your first test to unlock your ERCS score,
              score forecast, and behavioral insights.
            </Text>
          </Card>
        )}

        {/* ── Last Test Summary ── */}
        {lastTest && (
          <Card style={{ marginBottom: sp.md }}>
            <SectionLabel>Last Attempt</SectionLabel>
            <View style={styles.lastTestRow}>
              <View>
                <Text style={styles.lastTestTitle}>
                  {lastTest.exam} · {lastTest.mode}
                </Text>
                <Text style={styles.lastTestMeta}>
                  {lastTest.date} · {lastTest.correct}✓  {lastTest.wrong}✗  {lastTest.skipped}–
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[
                  styles.lastTestPct,
                  {
                    color: lastTest.pct >= 60 ? colors.success
                      : lastTest.pct >= 40 ? colors.warning
                      : colors.danger
                  }
                ]}>
                  {lastTest.pct}%
                </Text>
                <Text style={styles.lastTestScore}>
                  {lastTest.score}/{lastTest.maxScore} marks
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* ── Exam Selector ── */}
        <SectionLabel style={{ marginTop: sp.sm }}>
          Select Exam
        </SectionLabel>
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
                styles.modeCard,
                selectedMode === mode.id && styles.modeCardActive,
              ]}
              activeOpacity={0.8}
            >
              {/* Icon */}
              <View style={[
                styles.modeIcon,
                selectedMode === mode.id && { backgroundColor: colors.accent },
              ]}>
                <Ionicons
                  name={mode.icon}
                  size={20}
                  color={selectedMode === mode.id ? '#fff' : colors.textSecondary}
                />
              </View>

              {/* Text */}
              <View style={{ flex: 1, marginLeft: sp.md }}>
                <Text style={[
                  styles.modeLabel,
                  selectedMode === mode.id && { color: colors.accent },
                ]}>
                  {mode.label}
                </Text>
                <Text style={styles.modeDesc}>{mode.desc}</Text>
              </View>

              {/* Checkmark when selected */}
              {selectedMode === mode.id && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={colors.accent}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Subject Selector (only for subject mode) ── */}
        {selectedMode === 'subject' && (
          <View style={{ marginBottom: sp.lg }}>
            <SectionLabel>Subject</SectionLabel>
            <View style={{ flexDirection: 'row', gap: sp.sm }}>
              {Object.keys(QUESTION_BANK).map(subj => {
                const sc = SUBJECT_CONFIG[subj];
                const active = selectedSubject === subj;
                return (
                  <TouchableOpacity
                    key={subj}
                    onPress={() => setSelectedSubject(subj)}
                    style={[
                      styles.subjectBtn,
                      active
                        ? { backgroundColor: sc.bg, borderColor: sc.color }
                        : { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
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

        {/* ── Recent History ── */}
        {history.length > 1 && (
          <View style={{ marginBottom: sp.xl }}>
            <View style={styles.historyHeader}>
              <SectionLabel style={{ marginBottom: 0 }}>
                Recent Attempts
              </SectionLabel>
              <TouchableOpacity onPress={() => navigation.navigate('Analytics')}>
                <Text style={styles.viewAll}>View all →</Text>
              </TouchableOpacity>
            </View>

            {history.slice(-3).reverse().map(h => (
              <View key={h.id} style={styles.historyRow}>
                <View style={[
                  styles.historyDot,
                  {
                    backgroundColor: h.pct >= 60 ? colors.success
                      : h.pct >= 40 ? colors.warning
                      : colors.danger,
                  },
                ]} />
                <Text style={styles.historyLabel} numberOfLines={1}>
                  {h.exam} · {h.mode} · {h.date}
                </Text>
                <Text style={styles.historyScore}>
                  {h.score}/{h.maxScore}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Start Button ── */}
        <PrimaryButton
          label={`Start ${
            selectedMode === 'full' ? 'Full Mock' :
            selectedMode === 'mini' ? 'Mini Mock' :
            selectedSubject + ' Test'
          } →`}
          onPress={handleStart}
          style={{ marginBottom: sp.xxxl }}
        />

      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: sp.xl,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: sp.xl,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subGreeting: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },

  // ERCS Card
  ercsCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: sp.lg,
    marginBottom: sp.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ercsLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  ercsValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
  },
  ercsMax: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.4)',
    marginBottom: 4,
  },
  ercsCategory: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  ercsCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ercsCircleText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  ercsCircleSub: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
  },

  // Welcome card
  welcomeCard: {
    alignItems: 'center',
    paddingVertical: sp.xl,
    marginBottom: sp.md,
  },
  welcomeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: sp.md,
    textAlign: 'center',
  },
  welcomeDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: sp.sm,
    lineHeight: 20,
  },

  // Last test
  lastTestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastTestTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  lastTestMeta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  lastTestPct: {
    fontSize: 26,
    fontWeight: '700',
  },
  lastTestScore: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },

  // Mode cards
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: sp.md,
    marginBottom: sp.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeCardActive: {
    borderColor: colors.accent,
    backgroundColor: '#f0f5ff',
  },
  modeIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  modeDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Subject buttons
  subjectBtn: {
    flex: 1,
    paddingVertical: sp.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },

  // History
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: sp.sm,
  },
  viewAll: {
    fontSize: 12,
    color: colors.accent,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: sp.sm + 2,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
    gap: sp.sm,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  historyLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  historyScore: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
  },
});