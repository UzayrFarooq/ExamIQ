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
import { sp, radius, SUBJECT_CONFIG, DIFF_COLOR } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { Card, SectionLabel, ProgressBar, Tag, GaugeRow, PrimaryButton, SecondaryButton } from '../components/UI';
import { useApp } from '../context/AppContext';
import { QUESTION_BANK } from '../data/questions';

function ScoreRing({ pct }) {
  const { colors } = useTheme();
  const color = pct >= 60 ? colors.success : pct >= 40 ? colors.warning : colors.danger;
  return (
    <View style={[r.outer, { borderColor: color }]}>
      <Text style={[r.value, { color }]}>{pct}%</Text>
      <Text style={[r.label, { color: colors.textMuted }]}>accuracy</Text>
    </View>
  );
}

const r = StyleSheet.create({
  outer: { width: 96, height: 96, borderRadius: 48, borderWidth: 6, alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 22, fontWeight: '700' },
  label: { fontSize: 10, marginTop: 1 },
});

export default function ResultsScreen({ route, navigation }) {
  const { colors } = useTheme();
  const { addResult } = useApp();
  const {
    questions, answers, answerLog,
    correct, wrong, skipped,
    score, maxScore, pct,
    totalSeconds, timeLimit,
    exam, mode, subject,
  } = route.params;

  const [activeTab, setActiveTab] = useState('Overview');
  const TABS = ['Overview', 'Solutions', 'Insights'];

  useEffect(() => {
    addResult({ exam, mode, subject, correct, wrong, skipped, score, maxScore, pct, totalSeconds });
  }, []);

  const ercs = Math.min(900, Math.max(300, Math.round(300 + pct * 4.5 + correct * 2)));
  const ercsColor = ercs >= 800 ? colors.success : ercs >= 700 ? colors.accent : ercs >= 600 ? colors.warning : colors.danger;
  const ercsLabel = ercs >= 800 ? 'Elite' : ercs >= 700 ? 'Good' : ercs >= 600 ? 'Average' : 'Needs Work';
  const projectedScore = Math.max(0, Math.min(720, Math.round(pct * 7.2 - (wrong / questions.length) * 30 + 45)));

  const fmtDuration = (s) => `${Math.floor(s / 60)}m ${s % 60}s`;

  const subjectStats = Object.entries(QUESTION_BANK).map(([subj, qs]) => {
    const relevant = qs.filter(q => questions.find(rq => rq.id === q.id));
    if (!relevant.length) return null;
    const c = relevant.filter(q => answers[q.id] === q.correct).length;
    const w = relevant.filter(q => answers[q.id] !== undefined && answers[q.id] !== q.correct).length;
    const sk = relevant.filter(q => answers[q.id] === undefined).length;
    const p = Math.round((c / relevant.length) * 100);
    return { subj, total: relevant.length, correct: c, wrong: w, skipped: sk, pct: p };
  }).filter(Boolean);

  const insights = [];
  const changeMistakes = Object.entries(answerLog).filter(([idx, log]) => {
    const q = questions[parseInt(idx)];
    return log?.changed && answers[q?.id] !== q?.correct && log?.firstAnswer === q?.correct;
  });
  if (changeMistakes.length > 0) {
    insights.push({
      icon: 'swap-horizontal-outline', color: colors.warning, bg: colors.warningBg,
      title: `Answer changes cost you ${changeMistakes.length} mark(s)`,
      desc: `You changed from the correct answer ${changeMistakes.length} time(s). Trust your first instinct.`,
    });
  }
  const cutoff = Math.floor(questions.length * 0.4);
  const earlyWrong = questions.slice(0, cutoff).filter(q => answers[q.id] !== undefined && answers[q.id] !== q.correct).length;
  const lateWrong  = questions.slice(Math.floor(questions.length * 0.6)).filter(q => answers[q.id] !== undefined && answers[q.id] !== q.correct).length;
  if (lateWrong > earlyWrong + 1) {
    insights.push({
      icon: 'timer-outline', color: colors.danger, bg: colors.dangerBg,
      title: 'Accuracy drops in later questions',
      desc: `${lateWrong} wrong in last 40% vs ${earlyWrong} in first 40%. Attention fatigue detected.`,
    });
  }
  const hardAttempted = questions.filter(q => q.difficulty === 'hard' && answers[q.id] !== undefined);
  const hardWrong     = hardAttempted.filter(q => answers[q.id] !== q.correct).length;
  if (hardAttempted.length > 0 && hardWrong / hardAttempted.length > 0.6) {
    insights.push({
      icon: 'alert-circle-outline', color: colors.warning, bg: colors.warningBg,
      title: 'Hard questions are hurting your score',
      desc: `${hardWrong}/${hardAttempted.length} hard questions wrong. Consider skipping unfamiliar ones.`,
    });
  }
  const assertionQs    = questions.filter(q => q.question.toLowerCase().includes('assertion'));
  const assertionWrong = assertionQs.filter(q => answers[q.id] !== undefined && answers[q.id] !== q.correct).length;
  if (assertionQs.length > 0 && assertionWrong >= 1) {
    insights.push({
      icon: 'list-outline', color: colors.danger, bg: colors.dangerBg,
      title: 'Assertion–reason questions need work',
      desc: `${assertionWrong}/${assertionQs.length} assertion-reason questions wrong.`,
    });
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={colors.bg === '#f5f5f4' ? 'dark-content' : 'light-content'} />

      {/* Header */}
      <View style={[s.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[s.headerTitle, { color: colors.textPrimary }]}>Test Results</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={s.homeBtn}>
          <Ionicons name="home-outline" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Hero */}
      <View style={[s.hero, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[s.heroExam, { color: colors.textMuted }]}>{exam} · {mode}</Text>
          <Text style={[s.heroScore, { color: colors.textPrimary }]}>{score}</Text>
          <Text style={[s.heroMax, { color: colors.textSecondary }]}>out of {maxScore} marks</Text>
          <View style={s.heroStats}>
            <Text style={{ fontSize: 13, color: colors.successText }}>✓ {correct}</Text>
            <Text style={{ fontSize: 13, color: colors.dangerText,  marginLeft: sp.md }}>✗ {wrong}</Text>
            <Text style={{ fontSize: 13, color: colors.textMuted,   marginLeft: sp.md }}>– {skipped}</Text>
            <Text style={{ fontSize: 13, color: colors.textMuted,   marginLeft: sp.md }}>⏱ {fmtDuration(totalSeconds)}</Text>
          </View>
        </View>
        <ScoreRing pct={pct} />
      </View>

      {/* Tabs */}
      <View style={[s.tabBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[s.tab, activeTab === tab && { borderBottomColor: colors.accent }]}
          >
            <Text style={[s.tabText, { color: activeTab === tab ? colors.accent : colors.textMuted }, activeTab === tab && { fontWeight: '600' }]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        {/* OVERVIEW */}
        {activeTab === 'Overview' && (
          <>
            <Card>
              <SectionLabel>Subject Breakdown</SectionLabel>
              {subjectStats.map(({ subj, total, correct: c, wrong: w, skipped: sk, pct: p }) => {
                const sc = SUBJECT_CONFIG[subj];
                return (
                  <View key={subj} style={{ marginBottom: sp.lg }}>
                    <View style={[s.subjectRow]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: sp.sm }}>
                        <Tag label={subj} bg={sc.bg} color={sc.text} />
                        <Text style={{ fontSize: 12, color: colors.textSecondary }}>{c}/{total} correct</Text>
                      </View>
                      <Text style={{ fontSize: 15, fontWeight: '600', color: p >= 70 ? colors.success : p >= 50 ? colors.warning : colors.danger }}>{p}%</Text>
                    </View>
                    <ProgressBar value={c} max={total} color={sc.color} height={6} />
                    <View style={{ flexDirection: 'row', gap: sp.lg, marginTop: sp.xs }}>
                      <Text style={{ fontSize: 11, color: colors.successText }}>+{c * 4} marks</Text>
                      <Text style={{ fontSize: 11, color: colors.dangerText }}>−{w} marks</Text>
                      <Text style={{ fontSize: 11, color: colors.textMuted }}>{sk} skipped</Text>
                    </View>
                  </View>
                );
              })}
            </Card>

            <Card>
              <SectionLabel>Difficulty Analysis</SectionLabel>
              {['easy', 'medium', 'hard'].map(diff => {
                const qs = questions.filter(q => q.difficulty === diff);
                const c  = qs.filter(q => answers[q.id] === q.correct).length;
                const p  = qs.length ? Math.round((c / qs.length) * 100) : 0;
                return (
                  <View key={diff} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: sp.md }}>
                    <Text style={{ width: 58, fontSize: 13, color: colors.textSecondary, textTransform: 'capitalize' }}>{diff}</Text>
                    <View style={{ flex: 1, marginHorizontal: sp.md }}>
                      <ProgressBar value={c} max={qs.length} color={DIFF_COLOR[diff]} height={5} />
                    </View>
                    <Text style={{ fontSize: 12, fontWeight: '500', minWidth: 80, textAlign: 'right', color: colors.textPrimary }}>{c}/{qs.length} ({p}%)</Text>
                  </View>
                );
              })}
            </Card>

            <Card>
              <SectionLabel>Marks Breakdown</SectionLabel>
              {[
                { dot: colors.success, label: `Correct × 4  (${correct} questions)`, value: `+${correct * 4}`, color: colors.success },
                { dot: colors.danger,  label: `Wrong × −1  (${wrong} questions)`,    value: `−${wrong}`,       color: colors.danger },
                { dot: colors.textMuted, label: `Skipped  (${skipped} questions)`,   value: '0',               color: colors.textMuted },
              ].map(({ dot, label, value, color }) => (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: sp.sm }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: dot, marginRight: sp.sm }} />
                  <Text style={{ fontSize: 13, color: colors.textSecondary, flex: 1 }}>{label}</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color }}>{value}</Text>
                </View>
              ))}
              <View style={[s.markTotal, { borderTopColor: colors.border }]}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary }}>Total Score</Text>
                <Text style={{ fontSize: 17, fontWeight: '700', color: colors.accent }}>{score}/{maxScore}</Text>
              </View>
            </Card>
          </>
        )}

        {/* SOLUTIONS */}
        {activeTab === 'Solutions' && (
          <View>
            {questions.map((q, idx) => {
              const userAnswer = answers[q.id];
              const isCorrect  = userAnswer === q.correct;
              const isSkipped  = userAnswer === undefined;
              const sc         = SUBJECT_CONFIG[q.subject];
              return (
                <View key={q.id} style={[s.solutionCard, { backgroundColor: colors.surface, borderColor: isCorrect ? colors.successBorder : isSkipped ? colors.border : colors.dangerBorder }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: sp.md }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: sp.sm, flex: 1 }}>
                      <Text style={{ fontSize: 12, color: colors.textMuted }}>Q{idx + 1}</Text>
                      <Tag label={q.subject} bg={sc.bg} color={sc.text} />
                      <Tag label={q.topic} bg={colors.surfaceAlt} color={colors.textSecondary} />
                    </View>
                    {isSkipped  ? <Tag label="Skipped" bg={colors.surfaceAlt} color={colors.textMuted} />
                    : isCorrect ? <Tag label="+4" bg={colors.successBg} color={colors.successText} />
                    :             <Tag label="−1" bg={colors.dangerBg}  color={colors.dangerText} />}
                  </View>
                  <Text style={[s.solutionQ, { color: colors.textPrimary }]}>{q.question}</Text>
                  <View style={{ gap: sp.sm }}>
                    {q.options.map((opt, i) => {
                      const isUser    = userAnswer === i;
                      const isCorrectOpt = q.correct === i;
                      let bg = 'transparent', border = colors.border, tColor = colors.textSecondary;
                      if (isCorrectOpt) { bg = colors.successBg; border = colors.successBorder; tColor = colors.successText; }
                      if (isUser && !isCorrectOpt) { bg = colors.dangerBg; border = colors.dangerBorder; tColor = colors.dangerText; }
                      return (
                        <View key={i} style={[s.solutionOpt, { backgroundColor: bg, borderColor: border }]}>
                          <Text style={{ fontSize: 12, fontWeight: '600', color: tColor, marginRight: sp.sm }}>{String.fromCharCode(65 + i)}.</Text>
                          <Text style={{ fontSize: 13, color: tColor, flex: 1, lineHeight: 20 }}>{opt}</Text>
                          {isCorrectOpt && <Ionicons name="checkmark-circle" size={16} color={colors.success} />}
                          {isUser && !isCorrectOpt && <Ionicons name="close-circle" size={16} color={colors.danger} />}
                        </View>
                      );
                    })}
                  </View>
                  <View style={[s.explanation, { backgroundColor: colors.surfaceAlt }]}>
                    <Text style={[s.explanationLabel, { color: colors.textMuted }]}>Explanation</Text>
                    <Text style={[s.explanationText, { color: colors.textSecondary }]}>{q.explanation}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* INSIGHTS */}
        {activeTab === 'Insights' && (
          <>
            <Card>
              <SectionLabel>Exam Readiness Score (ERCS)</SectionLabel>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: sp.sm, marginBottom: sp.md }}>
                <Text style={{ fontSize: 48, fontWeight: '700', color: ercsColor }}>{ercs}</Text>
                <Text style={{ fontSize: 20, color: colors.textMuted, marginBottom: 8 }}>/900</Text>
                <Text style={{ fontSize: 14, color: ercsColor, fontWeight: '600', marginBottom: 10 }}>· {ercsLabel}</Text>
              </View>
              <ProgressBar value={ercs - 300} max={600} color={ercsColor} height={8} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: sp.xs }}>
                {['300', 'Needs Work', 'Average', 'Good', 'Elite', '900'].map(l => (
                  <Text key={l} style={{ fontSize: 9, color: colors.textMuted }}>{l}</Text>
                ))}
              </View>
            </Card>

            {insights.length > 0 ? (
              <Card>
                <SectionLabel>Behavioral Patterns Detected</SectionLabel>
                {insights.map((ins, i) => (
                  <View key={i} style={[s.insightRow, i < insights.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: colors.border }]}>
                    <View style={[s.insightIcon, { backgroundColor: ins.bg }]}>
                      <Ionicons name={ins.icon} size={18} color={ins.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[s.insightTitle, { color: colors.textPrimary }]}>{ins.title}</Text>
                      <Text style={[s.insightDesc, { color: colors.textSecondary }]}>{ins.desc}</Text>
                    </View>
                  </View>
                ))}
              </Card>
            ) : (
              <View style={[s.noInsights, { backgroundColor: colors.successBg, borderColor: colors.successBorder }]}>
                <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                <Text style={{ fontSize: 14, color: colors.successText, marginLeft: sp.sm, fontWeight: '500' }}>No behavioral red flags detected</Text>
              </View>
            )}

            <Card>
              <SectionLabel>Exam-Day Score Projection (NEET /720)</SectionLabel>
              {[
                { label: 'Best case',   val: Math.min(720, projectedScore + 40), color: colors.success },
                { label: 'Most likely', val: projectedScore,                     color: colors.accent },
                { label: 'Worst case',  val: Math.max(0, projectedScore - 50),   color: colors.danger },
              ].map(({ label, val, color }) => (
                <View key={label} style={[s.projRow, { borderBottomColor: colors.border }]}>
                  <Text style={{ fontSize: 13, color: colors.textSecondary }}>{label}</Text>
                  <Text style={{ fontSize: 16, fontWeight: '600', color }}>{val}/720</Text>
                </View>
              ))}
              <Text style={[s.projNote, { color: colors.textMuted }]}>Accuracy improves after 5+ tests.</Text>
            </Card>

            <Card>
              <SectionLabel>Success Probabilities</SectionLabel>
              <GaugeRow label="Clearing NEET cutoff" value={Math.min(99, Math.round(pct * 1.4))} color={colors.success} />
              <GaugeRow label="AIR under 50,000"     value={Math.min(99, Math.round(pct * 1.1))} color={colors.accent} />
              <GaugeRow label="Govt medical seat"    value={Math.min(99, Math.round(pct * 0.9))} color={colors.purple} />
              <GaugeRow label="Burnout risk"         value={Math.max(10, 80 - Math.round(pct * 0.6))} color={colors.warning} />
            </Card>
          </>
        )}

        <View style={{ gap: sp.sm, marginTop: sp.md, marginBottom: 40 }}>
          <PrimaryButton label="Attempt again" onPress={() => navigation.replace('Exam', route.params)} />
          <SecondaryButton label="Go to Home"  onPress={() => navigation.navigate('Home')} />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:             { flex: 1 },
  header:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: sp.xl, paddingVertical: sp.md, borderBottomWidth: 0.5 },
  headerTitle:      { fontSize: 18, fontWeight: '700' },
  homeBtn:          { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  hero:             { flexDirection: 'row', alignItems: 'center', padding: sp.xl, borderBottomWidth: 0.5 },
  heroExam:         { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  heroScore:        { fontSize: 40, fontWeight: '700' },
  heroMax:          { fontSize: 13, marginTop: 2 },
  heroStats:        { flexDirection: 'row', marginTop: sp.sm },
  tabBar:           { flexDirection: 'row', borderBottomWidth: 0.5, paddingHorizontal: sp.xl },
  tab:              { paddingVertical: sp.md, marginRight: sp.xl, borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
  tabText:          { fontSize: 14, fontWeight: '500' },
  scroll:           { flex: 1 },
  content:          { padding: sp.xl },
  subjectRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: sp.sm },
  markTotal:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, paddingTop: sp.sm, marginTop: sp.sm },
  solutionCard:     { borderRadius: radius.lg, padding: sp.lg, marginBottom: sp.md, borderWidth: 1 },
  solutionQ:        { fontSize: 14, lineHeight: 22, marginBottom: sp.md },
  solutionOpt:      { flexDirection: 'row', alignItems: 'flex-start', padding: sp.sm + 2, borderRadius: radius.md, borderWidth: 1 },
  explanation:      { marginTop: sp.md, padding: sp.md, borderRadius: radius.md },
  explanationLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  explanationText:  { fontSize: 13, lineHeight: 20 },
  insightRow:       { flexDirection: 'row', gap: sp.md, paddingVertical: sp.md },
  insightIcon:      { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  insightTitle:     { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  insightDesc:      { fontSize: 13, lineHeight: 20 },
  noInsights:       { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: sp.lg, marginBottom: sp.md, borderWidth: 0.5 },
  projRow:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: sp.sm, borderBottomWidth: 0.5 },
  projNote:         { fontSize: 12, marginTop: sp.sm, lineHeight: 18 },
});