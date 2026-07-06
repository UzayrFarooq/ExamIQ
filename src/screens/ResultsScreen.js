import React, { useState, useEffect } from 'react';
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
import { colors, sp, radius, SUBJECT_CONFIG, DIFF_COLOR } from '../utils/theme';
import {
  Card,
  SectionLabel,
  ProgressBar,
  Tag,
  GaugeRow,
  PrimaryButton,
  SecondaryButton,
} from '../components/UI';
import { useApp } from '../context/AppContext';
import { QUESTION_BANK } from '../data/questions';

// ─────────────────────────────────────────────────────────────────
// SCORE RING
// The big circular accuracy display at the top
// ─────────────────────────────────────────────────────────────────
function ScoreRing({ pct }) {
  const color =
    pct >= 60 ? colors.success :
    pct >= 40 ? colors.warning :
    colors.danger;

  return (
    <View style={[ring.outer, { borderColor: color }]}>
      <Text style={[ring.value, { color }]}>{pct}%</Text>
      <Text style={ring.label}>accuracy</Text>
    </View>
  );
}

const ring = StyleSheet.create({
  outer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
  },
  label: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
  },
});

// ─────────────────────────────────────────────────────────────────
// MAIN RESULTS SCREEN
// ─────────────────────────────────────────────────────────────────
export default function ResultsScreen({ route, navigation }) {
  const { addResult } = useApp();

  const {
    questions,
    answers,
    answerLog,
    correct,
    wrong,
    skipped,
    score,
    maxScore,
    pct,
    totalSeconds,
    timeLimit,
    exam,
    mode,
    subject,
  } = route.params;

  const [activeTab, setActiveTab] = useState('Overview');
  const TABS = ['Overview', 'Solutions', 'Insights'];

  // Save result to global history once when screen loads
  useEffect(() => {
    addResult({
      exam,
      mode,
      subject,
      correct,
      wrong,
      skipped,
      score,
      maxScore,
      pct,
      totalSeconds,
    });
  }, []);

  // ── Derived calculations ──────────────────────────────────────

  // ERCS score — 300 to 900 range
  const ercs = Math.min(900, Math.max(300,
    Math.round(300 + pct * 4.5 + correct * 2)
  ));
  const ercsColor =
    ercs >= 800 ? colors.success :
    ercs >= 700 ? colors.accent :
    ercs >= 600 ? colors.warning :
    colors.danger;
  const ercsLabel =
    ercs >= 800 ? 'Elite' :
    ercs >= 700 ? 'Good' :
    ercs >= 600 ? 'Average' :
    'Needs Work';

  // Projected real exam score out of 720
  const projectedScore = Math.max(0, Math.min(720,
    Math.round(pct * 7.2 - (wrong / questions.length) * 30 + 45)
  ));

  // Format total seconds as "X m Y s"
  const fmtDuration = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  // Per-subject stats
  const subjectStats = Object.entries(QUESTION_BANK).map(([subj, qs]) => {
    // Only count questions that appeared in this test
    const relevant = qs.filter(q => questions.find(rq => rq.id === q.id));
    if (!relevant.length) return null;

    const c = relevant.filter(q => answers[q.id] === q.correct).length;
    const w = relevant.filter(q =>
      answers[q.id] !== undefined && answers[q.id] !== q.correct
    ).length;
    const s = relevant.filter(q => answers[q.id] === undefined).length;
    const p = Math.round((c / relevant.length) * 100);

    return { subj, total: relevant.length, correct: c, wrong: w, skipped: s, pct: p };
  }).filter(Boolean);

  // ── Behavioral insights ───────────────────────────────────────
  // These are auto-detected from how the student answered
  const insights = [];

  // 1. Answer change mistakes
  // Did they change FROM a correct answer TO a wrong one?
  const changeMistakes = Object.entries(answerLog).filter(([idx, log]) => {
    const q = questions[parseInt(idx)];
    return (
      log?.changed &&
      answers[q?.id] !== q?.correct &&
      log?.firstAnswer === q?.correct
    );
  });
  if (changeMistakes.length > 0) {
    insights.push({
      icon: 'swap-horizontal-outline',
      color: colors.warning,
      bg: colors.warningBg,
      title: `Answer changes cost you ${changeMistakes.length} mark(s)`,
      desc: `You changed from the correct answer ${changeMistakes.length} time(s). Your first instinct was right — trust it.`,
    });
  }

  // 2. Late test fatigue
  // More wrong answers in the last 40% of questions than the first 40%?
  const cutoff = Math.floor(questions.length * 0.4);
  const earlyWrong = questions
    .slice(0, cutoff)
    .filter(q => answers[q.id] !== undefined && answers[q.id] !== q.correct)
    .length;
  const lateWrong = questions
    .slice(Math.floor(questions.length * 0.6))
    .filter(q => answers[q.id] !== undefined && answers[q.id] !== q.correct)
    .length;

  if (lateWrong > earlyWrong + 1) {
    insights.push({
      icon: 'timer-outline',
      color: colors.danger,
      bg: colors.dangerBg,
      title: 'Accuracy drops in later questions',
      desc: `${lateWrong} wrong in last 40% vs ${earlyWrong} in first 40%. Attention fatigue pattern detected — practice timed full tests.`,
    });
  }

  // 3. Hard question trap
  // Getting more than 60% of hard questions wrong?
  const hardAttempted = questions.filter(q =>
    q.difficulty === 'hard' && answers[q.id] !== undefined
  );
  const hardWrong = hardAttempted.filter(q =>
    answers[q.id] !== q.correct
  ).length;

  if (hardAttempted.length > 0 && hardWrong / hardAttempted.length > 0.6) {
    insights.push({
      icon: 'alert-circle-outline',
      color: colors.warning,
      bg: colors.warningBg,
      title: 'Hard questions are hurting your score',
      desc: `${hardWrong}/${hardAttempted.length} hard questions wrong. Each wrong = −1 mark. Consider skipping unfamiliar hard questions.`,
    });
  }

  // 4. Assertion-reason weakness
  const assertionQs = questions.filter(q =>
    q.question.toLowerCase().includes('assertion')
  );
  const assertionWrong = assertionQs.filter(q =>
    answers[q.id] !== undefined && answers[q.id] !== q.correct
  ).length;

  if (assertionQs.length > 0 && assertionWrong >= 1) {
    insights.push({
      icon: 'list-outline',
      color: colors.danger,
      bg: colors.dangerBg,
      title: 'Assertion–reason questions need work',
      desc: `${assertionWrong}/${assertionQs.length} assertion-reason questions wrong. NEET has 10–15 of these per paper.`,
    });
  }

  // ── Render ────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Test Results</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          style={styles.homeBtn}
        >
          <Ionicons name="home-outline" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* ── Score Hero ── */}
      <View style={styles.hero}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroExam}>{exam} · {mode}</Text>
          <Text style={styles.heroScore}>{score}</Text>
          <Text style={styles.heroMax}>out of {maxScore} marks</Text>
          <View style={styles.heroStats}>
            <Text style={{ fontSize: 13, color: colors.successText }}>
              ✓ {correct}
            </Text>
            <Text style={{ fontSize: 13, color: colors.dangerText, marginLeft: sp.md }}>
              ✗ {wrong}
            </Text>
            <Text style={{ fontSize: 13, color: colors.textMuted, marginLeft: sp.md }}>
              – {skipped}
            </Text>
            <Text style={{ fontSize: 13, color: colors.textMuted, marginLeft: sp.md }}>
              ⏱ {fmtDuration(totalSeconds)}
            </Text>
          </View>
        </View>
        <ScoreRing pct={pct} />
      </View>

      {/* ── Tab Bar ── */}
      <View style={styles.tabBar}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
          >
            <Text style={[
              styles.tabText,
              activeTab === tab && styles.tabTextActive,
            ]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Tab Content ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {/* ════════════════════════════════════════════════════
            TAB 1 — OVERVIEW
            Subject breakdown, difficulty analysis, marks
        ════════════════════════════════════════════════════ */}
        {activeTab === 'Overview' && (
          <>
            {/* Subject breakdown */}
            <Card>
              <SectionLabel>Subject Breakdown</SectionLabel>
              {subjectStats.map(({ subj, total, correct: c, wrong: w, skipped: s, pct: p }) => {
                const sc = SUBJECT_CONFIG[subj];
                return (
                  <View key={subj} style={{ marginBottom: sp.lg }}>
                    <View style={styles.subjectRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: sp.sm }}>
                        <Tag label={subj} bg={sc.bg} color={sc.text} />
                        <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                          {c}/{total} correct
                        </Text>
                      </View>
                      <Text style={[
                        styles.subjectPct,
                        { color: p >= 70 ? colors.success : p >= 50 ? colors.warning : colors.danger }
                      ]}>
                        {p}%
                      </Text>
                    </View>
                    <ProgressBar value={c} max={total} color={sc.color} height={6} />
                    <View style={{ flexDirection: 'row', gap: sp.lg, marginTop: sp.xs }}>
                      <Text style={{ fontSize: 11, color: colors.successText }}>
                        +{c * 4} marks
                      </Text>
                      <Text style={{ fontSize: 11, color: colors.dangerText }}>
                        −{w} marks
                      </Text>
                      <Text style={{ fontSize: 11, color: colors.textMuted }}>
                        {s} skipped
                      </Text>
                    </View>
                  </View>
                );
              })}
            </Card>

            {/* Difficulty analysis */}
            <Card>
              <SectionLabel>Difficulty Analysis</SectionLabel>
              {['easy', 'medium', 'hard'].map(diff => {
                const qs = questions.filter(q => q.difficulty === diff);
                const c = qs.filter(q => answers[q.id] === q.correct).length;
                const p = qs.length ? Math.round((c / qs.length) * 100) : 0;
                return (
                  <View key={diff} style={styles.diffRow}>
                    <Text style={styles.diffLabel}>{diff}</Text>
                    <View style={{ flex: 1, marginHorizontal: sp.md }}>
                      <ProgressBar value={c} max={qs.length} color={DIFF_COLOR[diff]} height={5} />
                    </View>
                    <Text style={styles.diffValue}>
                      {c}/{qs.length} ({p}%)
                    </Text>
                  </View>
                );
              })}
            </Card>

            {/* Marks breakdown */}
            <Card>
              <SectionLabel>Marks Breakdown</SectionLabel>
              {[
                { dot: colors.success, label: `Correct × 4  (${correct} questions)`, value: `+${correct * 4}`, color: colors.success },
                { dot: colors.danger,  label: `Wrong × −1  (${wrong} questions)`,    value: `−${wrong}`,       color: colors.danger },
                { dot: colors.textMuted, label: `Skipped  (${skipped} questions)`,   value: `0`,               color: colors.textMuted },
              ].map(({ dot, label, value, color }) => (
                <View key={label} style={styles.markRow}>
                  <View style={[styles.markDot, { backgroundColor: dot }]} />
                  <Text style={styles.markLabel}>{label}</Text>
                  <Text style={[styles.markValue, { color }]}>{value}</Text>
                </View>
              ))}
              <View style={styles.markTotal}>
                <Text style={{ fontSize: 15, fontWeight: '700' }}>Total Score</Text>
                <Text style={{ fontSize: 17, fontWeight: '700', color: colors.accent }}>
                  {score}/{maxScore}
                </Text>
              </View>
            </Card>
          </>
        )}

        {/* ════════════════════════════════════════════════════
            TAB 2 — SOLUTIONS
            Every question with correct answer + explanation
        ════════════════════════════════════════════════════ */}
        {activeTab === 'Solutions' && (
          <View>
            {questions.map((q, idx) => {
              const userAnswer = answers[q.id];
              const isCorrect  = userAnswer === q.correct;
              const isSkipped  = userAnswer === undefined;
              const sc         = SUBJECT_CONFIG[q.subject];

              return (
                <View
                  key={q.id}
                  style={[
                    styles.solutionCard,
                    isCorrect  && { borderColor: colors.successBorder },
                    !isCorrect && !isSkipped && { borderColor: colors.dangerBorder },
                  ]}
                >
                  {/* Solution header */}
                  <View style={styles.solutionHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: sp.sm, flex: 1 }}>
                      <Text style={{ fontSize: 12, color: colors.textMuted }}>
                        Q{idx + 1}
                      </Text>
                      <Tag label={q.subject} bg={sc.bg} color={sc.text} />
                      <Tag label={q.topic} bg={colors.surfaceAlt} color={colors.textSecondary} />
                    </View>
                    {isSkipped
                      ? <Tag label="Skipped" bg={colors.surfaceAlt} color={colors.textMuted} />
                      : isCorrect
                      ? <Tag label="+4" bg={colors.successBg} color={colors.successText} />
                      : <Tag label="−1" bg={colors.dangerBg} color={colors.dangerText} />
                    }
                  </View>

                  {/* Question text */}
                  <Text style={styles.solutionQ}>{q.question}</Text>

                  {/* Options with correct/wrong highlights */}
                  <View style={{ gap: sp.sm }}>
                    {q.options.map((opt, i) => {
                      const isUser    = userAnswer === i;
                      const isCorrectOpt = q.correct === i;

                      let bg     = 'transparent';
                      let border = colors.border;
                      let tColor = colors.textSecondary;

                      if (isCorrectOpt) {
                        bg = colors.successBg;
                        border = colors.successBorder;
                        tColor = colors.successText;
                      }
                      if (isUser && !isCorrectOpt) {
                        bg = colors.dangerBg;
                        border = colors.dangerBorder;
                        tColor = colors.dangerText;
                      }

                      return (
                        <View key={i} style={[styles.solutionOpt, { backgroundColor: bg, borderColor: border }]}>
                          <Text style={{ fontSize: 12, fontWeight: '600', color: tColor, marginRight: sp.sm }}>
                            {String.fromCharCode(65 + i)}.
                          </Text>
                          <Text style={{ fontSize: 13, color: tColor, flex: 1, lineHeight: 20 }}>
                            {opt}
                          </Text>
                          {isCorrectOpt && (
                            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                          )}
                          {isUser && !isCorrectOpt && (
                            <Ionicons name="close-circle" size={16} color={colors.danger} />
                          )}
                        </View>
                      );
                    })}
                  </View>

                  {/* Explanation */}
                  <View style={styles.explanation}>
                    <Text style={styles.explanationLabel}>Explanation</Text>
                    <Text style={styles.explanationText}>{q.explanation}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ════════════════════════════════════════════════════
            TAB 3 — INSIGHTS
            ERCS score, behavioral patterns, projections
        ════════════════════════════════════════════════════ */}
        {activeTab === 'Insights' && (
          <>
            {/* ERCS Score */}
            <Card>
              <SectionLabel>Exam Readiness Score (ERCS)</SectionLabel>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: sp.sm, marginBottom: sp.md }}>
                <Text style={{ fontSize: 48, fontWeight: '700', color: ercsColor }}>
                  {ercs}
                </Text>
                <Text style={{ fontSize: 20, color: colors.textMuted, marginBottom: 8 }}>
                  /900
                </Text>
                <Text style={{ fontSize: 14, color: ercsColor, fontWeight: '600', marginBottom: 10 }}>
                  · {ercsLabel}
                </Text>
              </View>
              <ProgressBar value={ercs - 300} max={600} color={ercsColor} height={8} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: sp.xs }}>
                {['300', 'Needs Work', 'Average', 'Good', 'Elite', '900'].map(l => (
                  <Text key={l} style={{ fontSize: 9, color: colors.textMuted }}>{l}</Text>
                ))}
              </View>
            </Card>

            {/* Behavioral patterns */}
            {insights.length > 0 ? (
              <Card>
                <SectionLabel>Behavioral Patterns Detected</SectionLabel>
                {insights.map((ins, i) => (
                  <View
                    key={i}
                    style={[
                      styles.insightRow,
                      i < insights.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: colors.border },
                    ]}
                  >
                    <View style={[styles.insightIcon, { backgroundColor: ins.bg }]}>
                      <Ionicons name={ins.icon} size={18} color={ins.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.insightTitle}>{ins.title}</Text>
                      <Text style={styles.insightDesc}>{ins.desc}</Text>
                    </View>
                  </View>
                ))}
              </Card>
            ) : (
              <View style={styles.noInsights}>
                <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                <Text style={{ fontSize: 14, color: colors.successText, marginLeft: sp.sm, fontWeight: '500' }}>
                  No behavioral red flags detected
                </Text>
              </View>
            )}

            {/* Exam day projection */}
            <Card>
              <SectionLabel>Exam-Day Score Projection (NEET /720)</SectionLabel>
              {[
                { label: 'Best case',    val: Math.min(720, projectedScore + 40), color: colors.success },
                { label: 'Most likely',  val: projectedScore,                     color: colors.accent },
                { label: 'Worst case',   val: Math.max(0, projectedScore - 50),   color: colors.danger },
              ].map(({ label, val, color }) => (
                <View key={label} style={styles.projRow}>
                  <Text style={{ fontSize: 13, color: colors.textSecondary }}>{label}</Text>
                  <Text style={{ fontSize: 16, fontWeight: '600', color }}>{val}/720</Text>
                </View>
              ))}
              <Text style={styles.projNote}>
                Accuracy improves after 5+ tests. Based on 1 test currently.
              </Text>
            </Card>

            {/* Success probabilities */}
            <Card>
              <SectionLabel>Success Probabilities</SectionLabel>
              <GaugeRow
                label="Clearing NEET cutoff"
                value={Math.min(99, Math.round(pct * 1.4))}
                color={colors.success}
              />
              <GaugeRow
                label="AIR under 50,000"
                value={Math.min(99, Math.round(pct * 1.1))}
                color={colors.accent}
              />
              <GaugeRow
                label="Govt medical seat"
                value={Math.min(99, Math.round(pct * 0.9))}
                color={colors.purple}
              />
              <GaugeRow
                label="Burnout risk"
                value={Math.max(10, 80 - Math.round(pct * 0.6))}
                color={colors.warning}
              />
            </Card>
          </>
        )}

        {/* ── Action Buttons ── */}
        <View style={{ gap: sp.sm, marginTop: sp.md, marginBottom: 40 }}>
          <PrimaryButton
            label="Attempt again"
            onPress={() => navigation.replace('Exam', route.params)}
          />
          <SecondaryButton
            label="Go to Home"
            onPress={() => navigation.navigate('Home')}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: sp.xl,
    paddingVertical: sp.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  homeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },

  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: sp.xl,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  heroExam: {
    fontSize: 12,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  heroScore: { fontSize: 40, fontWeight: '700', color: colors.textPrimary },
  heroMax: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  heroStats: { flexDirection: 'row', marginTop: sp.sm },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
    paddingHorizontal: sp.xl,
  },
  tab: {
    paddingVertical: sp.md,
    marginRight: sp.xl,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.accent },
  tabText: { fontSize: 14, fontWeight: '500', color: colors.textMuted },
  tabTextActive: { color: colors.accent, fontWeight: '600' },

  scroll: { flex: 1 },
  content: { padding: sp.xl },

  subjectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: sp.sm,
  },
  subjectPct: { fontSize: 16, fontWeight: '600' },

  diffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: sp.md,
  },
  diffLabel: {
    width: 58,
    fontSize: 13,
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  diffValue: {
    fontSize: 12,
    fontWeight: '500',
    minWidth: 80,
    textAlign: 'right',
    color: colors.textPrimary,
  },

  markRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: sp.sm,
  },
  markDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: sp.sm,
  },
  markLabel: { fontSize: 13, color: colors.textSecondary, flex: 1 },
  markValue: { fontSize: 14, fontWeight: '600' },
  markTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: sp.sm,
    marginTop: sp.sm,
  },

  solutionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: sp.lg,
    marginBottom: sp.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  solutionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: sp.md,
  },
  solutionQ: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textPrimary,
    marginBottom: sp.md,
  },
  solutionOpt: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: sp.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  explanation: {
    marginTop: sp.md,
    padding: sp.md,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
  },
  explanationLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },

  insightRow: {
    flexDirection: 'row',
    gap: sp.md,
    paddingVertical: sp.md,
  },
  insightIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  insightDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },

  noInsights: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successBg,
    borderRadius: radius.lg,
    padding: sp.lg,
    marginBottom: sp.md,
    borderWidth: 0.5,
    borderColor: colors.successBorder,
  },

  projRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: sp.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  projNote: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: sp.sm,
    lineHeight: 18,
  },
});