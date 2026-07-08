import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sp, radius, SUBJECT_CONFIG, DIFF_COLOR } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { Tag, ProgressBar } from '../components/UI';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function PaletteModal({ visible, questions, current, answers, flagged, visited, onGoTo, onClose }) {
  const { colors } = useTheme();

  function getStatus(idx) {
    const qid = questions[idx]?.id;
    const isAnswered = answers[qid] !== undefined;
    const isFlagged  = flagged[idx];
    if (isAnswered && isFlagged) return 'answeredFlagged';
    if (isAnswered)  return 'answered';
    if (isFlagged)   return 'flagged';
    if (visited[idx]) return 'visited';
    return 'none';
  }

  const STATUS_BG = {
    answered:        colors.success,
    answeredFlagged: colors.purple,
    flagged:         colors.warning,
    visited:         colors.dangerBg,
    none:            colors.surfaceAlt,
  };
  const STATUS_TEXT = {
    answered:        '#fff',
    answeredFlagged: '#fff',
    flagged:         '#fff',
    visited:         colors.danger,
    none:            colors.textMuted,
  };

  const answeredCount = Object.keys(answers).length;
  const flaggedCount  = Object.values(flagged).filter(Boolean).length;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>

        <View style={[p.header, { borderBottomColor: colors.border }]}>
          <Text style={[p.title, { color: colors.textPrimary }]}>Question Palette</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={[p.legend, { borderBottomColor: colors.border }]}>
          {[
            { color: colors.success,    label: `${answeredCount} Answered` },
            { color: colors.warning,    label: `${flaggedCount} Flagged` },
            { color: colors.purple,     label: 'Answered + Flagged' },
            { color: colors.dangerBg,   label: 'Visited', textColor: colors.danger },
            { color: colors.surfaceAlt, label: 'Not visited' },
          ].map(({ color, label, textColor }) => (
            <View key={label} style={p.legendRow}>
              <View style={[p.legendDot, { backgroundColor: color, borderColor: colors.border }]} />
              <Text style={[p.legendText, { color: textColor || colors.textSecondary }]}>{label}</Text>
            </View>
          ))}
        </View>

        <ScrollView contentContainerStyle={p.grid}>
          {questions.map((_, idx) => {
            const status = getStatus(idx);
            return (
              <TouchableOpacity
                key={idx}
                onPress={() => { onGoTo(idx); onClose(); }}
                style={[
                  p.qBtn,
                  { backgroundColor: STATUS_BG[status] },
                  current === idx && [p.qBtnActive, { borderColor: colors.accent }],
                ]}
                activeOpacity={0.8}
              >
                <Text style={[p.qBtnText, { color: STATUS_TEXT[status] }, current === idx && { color: '#fff' }]}>
                  {idx + 1}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

      </SafeAreaView>
    </Modal>
  );
}

function SubmitModal({ visible, answered, total, flagged, onConfirm, onCancel }) {
  const { colors } = useTheme();
  const unanswered = total - answered;
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onCancel}>
      <View style={sub.overlay}>
        <View style={[sub.box, { backgroundColor: colors.surface }]}>
          <Text style={[sub.title, { color: colors.textPrimary }]}>Submit test?</Text>
          <Text style={[sub.desc, { color: colors.textSecondary }]}>
            {answered} answered · {flagged} flagged · {unanswered} unanswered
          </Text>
          {unanswered > 0 && (
            <View style={[sub.warning, { backgroundColor: colors.warningBg }]}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.warningText} />
              <Text style={[sub.warningText, { color: colors.warningText }]}>
                {unanswered} question{unanswered > 1 ? 's' : ''} still unanswered
              </Text>
            </View>
          )}
          <TouchableOpacity onPress={onConfirm} style={[sub.confirmBtn, { backgroundColor: colors.danger }]}>
            <Text style={sub.confirmText}>Yes, submit</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onCancel} style={[sub.cancelBtn, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[sub.cancelText, { color: colors.textPrimary }]}>Go back</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function ExamScreen({ route, navigation }) {
  const { colors } = useTheme();
  const { questions, timeLimit, exam, mode, subject } = route.params;

  const [currentIdx, setCurrentIdx]   = useState(0);
  const [answers, setAnswers]         = useState({});
  const [flagged, setFlagged]         = useState({});
  const [visited, setVisited]         = useState({ 0: true });
  const [timeLeft, setTimeLeft]       = useState(timeLimit);
  const [showPalette, setShowPalette] = useState(false);
  const [showSubmit, setShowSubmit]   = useState(false);
  const [answerLog, setAnswerLog]     = useState({});
  const qStartTime                    = useRef(Date.now());
  const timerRef                      = useRef(null);
  const pulseAnim                     = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); handleSubmit(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (timeLeft === 59) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,   duration: 500, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [timeLeft]);

  const logTimeOnQuestion = useCallback((idx) => {
    const spent = Math.round((Date.now() - qStartTime.current) / 1000);
    setAnswerLog(prev => ({
      ...prev,
      [idx]: { ...(prev[idx] || {}), timeSpent: (prev[idx]?.timeSpent || 0) + spent },
    }));
    qStartTime.current = Date.now();
  }, []);

  const goTo = useCallback((idx) => {
    logTimeOnQuestion(currentIdx);
    setCurrentIdx(idx);
    setVisited(prev => ({ ...prev, [idx]: true }));
  }, [currentIdx, logTimeOnQuestion]);

  const selectAnswer = (optionIdx) => {
    const q = questions[currentIdx];
    const prevAnswer = answers[q.id];
    setAnswers(prev => ({ ...prev, [q.id]: optionIdx }));
    setAnswerLog(prev => ({
      ...prev,
      [currentIdx]: {
        ...(prev[currentIdx] || {}),
        changed: prevAnswer !== undefined && prevAnswer !== optionIdx,
        firstAnswer: prev[currentIdx]?.firstAnswer ?? optionIdx,
      },
    }));
  };

  const toggleFlag  = () => setFlagged(prev => ({ ...prev, [currentIdx]: !prev[currentIdx] }));
  const clearAnswer = () => setAnswers(prev => { const u = { ...prev }; delete u[questions[currentIdx].id]; return u; });

  const handleSubmit = useCallback(() => {
    clearInterval(timerRef.current);
    logTimeOnQuestion(currentIdx);
    let correct = 0, wrong = 0, skipped = 0;
    questions.forEach(q => {
      if (answers[q.id] === undefined) skipped++;
      else if (answers[q.id] === q.correct) correct++;
      else wrong++;
    });
    const score        = correct * 4 - wrong;
    const maxScore     = questions.length * 4;
    const pct          = Math.round((correct / questions.length) * 100);
    const totalSeconds = timeLimit - timeLeft;
    navigation.replace('Results', {
      questions, answers, answerLog,
      correct, wrong, skipped,
      score, maxScore, pct,
      totalSeconds, timeLimit,
      exam, mode, subject,
    });
  }, [answers, answerLog, currentIdx, timeLeft, questions]);

  const q             = questions[currentIdx];
  const sc            = SUBJECT_CONFIG[q.subject] || SUBJECT_CONFIG.Physics;
  const answeredCount = Object.keys(answers).length;
  const flaggedCount  = Object.values(flagged).filter(Boolean).length;
  const timeWarning   = timeLeft < 300;
  const timeCritical  = timeLeft < 60;
  const timerColor    = timeCritical ? colors.danger : timeWarning ? colors.warning : colors.textPrimary;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.surface }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={colors.bg === '#f5f5f4' ? 'dark-content' : 'light-content'} />

      {/* Top Bar */}
      <View style={[s.topBar, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => setShowSubmit(true)} style={s.topBarBtn}>
          <Ionicons name="close" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
        <View style={s.topCenter}>
          <Text style={[s.examLabel, { color: colors.textMuted }]}>{exam} · {mode}</Text>
          <Animated.View style={{ transform: [{ scale: timeCritical ? pulseAnim : 1 }] }}>
            <Text style={[s.timer, { color: timerColor }]}>{formatTime(timeLeft)}</Text>
          </Animated.View>
        </View>
        <TouchableOpacity onPress={() => setShowPalette(true)} style={s.topBarBtn}>
          <Ionicons name="grid-outline" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Progress Strip */}
      <View style={[s.progressStrip, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ProgressBar value={answeredCount} max={questions.length} color={colors.success} height={3} style={{ flex: 1 }} />
        <Text style={[s.progressText, { color: colors.textMuted }]}>{currentIdx + 1}/{questions.length}</Text>
      </View>

      {/* Question */}
      <ScrollView style={[s.qScroll, { backgroundColor: colors.bg }]} contentContainerStyle={s.qContent} showsVerticalScrollIndicator={false}>

        <View style={s.tagRow}>
          <Tag label={q.subject} bg={sc.bg} color={sc.text} />
          <View style={{ width: sp.sm }} />
          <Tag label={q.topic} bg={colors.surfaceAlt} color={colors.textSecondary} />
          <View style={{ width: sp.sm }} />
          <Tag label={q.difficulty} bg={DIFF_COLOR[q.difficulty] + '25'} color={DIFF_COLOR[q.difficulty]} />
          {flagged[currentIdx] && (
            <>
              <View style={{ width: sp.sm }} />
              <Tag label="Flagged" bg={colors.warningBg} color={colors.warningText} />
            </>
          )}
        </View>

        <Text style={[s.qNumber, { color: colors.textMuted }]}>Question {currentIdx + 1}</Text>
        <Text style={[s.qText, { color: colors.textPrimary }]}>{q.question}</Text>

        <View style={s.optionsList}>
          {q.options.map((option, i) => {
            const isSelected = answers[q.id] === i;
            return (
              <TouchableOpacity
                key={i}
                onPress={() => selectAnswer(i)}
                style={[
                  s.option,
                  {
                    backgroundColor: isSelected ? colors.accent + '15' : colors.surface,
                    borderColor: isSelected ? colors.accent : colors.border,
                  },
                ]}
                activeOpacity={0.75}
              >
                <View style={[
                  s.optionBadge,
                  {
                    backgroundColor: isSelected ? colors.accent : colors.surfaceAlt,
                    borderColor: isSelected ? colors.accent : colors.border,
                  },
                ]}>
                  <Text style={[s.optionBadgeText, { color: isSelected ? '#fff' : colors.textSecondary }]}>
                    {String.fromCharCode(65 + i)}
                  </Text>
                </View>
                <Text style={[s.optionText, { color: isSelected ? colors.accent : colors.textPrimary }]}>
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={s.actionRow}>
          <TouchableOpacity
            onPress={toggleFlag}
            style={[
              s.actionBtn,
              {
                backgroundColor: flagged[currentIdx] ? colors.warningBg : colors.surface,
                borderColor: flagged[currentIdx] ? colors.warning : colors.border,
              },
            ]}
          >
            <Ionicons name={flagged[currentIdx] ? 'flag' : 'flag-outline'} size={15} color={flagged[currentIdx] ? colors.warning : colors.textSecondary} />
            <Text style={[s.actionBtnText, { color: flagged[currentIdx] ? colors.warning : colors.textSecondary }]}>
              {flagged[currentIdx] ? 'Unflag' : 'Flag for review'}
            </Text>
          </TouchableOpacity>
          {answers[q.id] !== undefined && (
            <TouchableOpacity onPress={clearAnswer} style={[s.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="backspace-outline" size={15} color={colors.textSecondary} />
              <Text style={[s.actionBtnText, { color: colors.textSecondary }]}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

      </ScrollView>

      {/* Bottom Nav */}
      <View style={[s.bottomNav, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => goTo(Math.max(0, currentIdx - 1))}
          disabled={currentIdx === 0}
          style={[s.navBtn, currentIdx === 0 && s.navBtnDisabled]}
        >
          <Ionicons name="arrow-back" size={18} color={currentIdx === 0 ? colors.textMuted : colors.textPrimary} />
          <Text style={[s.navBtnText, { color: currentIdx === 0 ? colors.textMuted : colors.textPrimary }]}>Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setShowSubmit(true)} style={[s.submitBtn, { backgroundColor: colors.danger }]}>
          <Text style={s.submitBtnText}>Submit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => goTo(Math.min(questions.length - 1, currentIdx + 1))}
          disabled={currentIdx === questions.length - 1}
          style={[s.navBtn, s.navBtnRight, currentIdx === questions.length - 1 && s.navBtnDisabled]}
        >
          <Text style={[s.navBtnText, { color: currentIdx === questions.length - 1 ? colors.textMuted : colors.textPrimary }]}>Next</Text>
          <Ionicons name="arrow-forward" size={18} color={currentIdx === questions.length - 1 ? colors.textMuted : colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <PaletteModal
        visible={showPalette}
        questions={questions}
        current={currentIdx}
        answers={answers}
        flagged={flagged}
        visited={visited}
        onGoTo={goTo}
        onClose={() => setShowPalette(false)}
      />

      <SubmitModal
        visible={showSubmit}
        answered={answeredCount}
        total={questions.length}
        flagged={flaggedCount}
        onConfirm={handleSubmit}
        onCancel={() => setShowSubmit(false)}
      />

    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:           { flex: 1 },
  topBar:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: sp.lg, paddingVertical: sp.md, borderBottomWidth: 0.5 },
  topBarBtn:      { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  topCenter:      { alignItems: 'center' },
  examLabel:      { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  timer:          { fontSize: 24, fontWeight: '700' },
  progressStrip:  { flexDirection: 'row', alignItems: 'center', gap: sp.sm, paddingHorizontal: sp.lg, paddingVertical: sp.sm, borderBottomWidth: 0.5 },
  progressText:   { fontSize: 11, minWidth: 40, textAlign: 'right' },
  qScroll:        { flex: 1 },
  qContent:       { padding: sp.xl, paddingBottom: 40 },
  tagRow:         { flexDirection: 'row', flexWrap: 'wrap', marginBottom: sp.lg },
  qNumber:        { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: sp.sm },
  qText:          { fontSize: 15, lineHeight: 26, fontWeight: '400', marginBottom: sp.xl },
  optionsList:    { gap: sp.md, marginBottom: sp.xl },
  option:         { flexDirection: 'row', alignItems: 'flex-start', gap: sp.md, borderRadius: radius.lg, padding: sp.md, borderWidth: 1 },
  optionBadge:    { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, flexShrink: 0 },
  optionBadgeText:{ fontSize: 12, fontWeight: '600' },
  optionText:     { fontSize: 14, lineHeight: 22, flex: 1, paddingTop: 3 },
  actionRow:      { flexDirection: 'row', gap: sp.sm },
  actionBtn:      { flexDirection: 'row', alignItems: 'center', gap: sp.xs, paddingHorizontal: sp.md, paddingVertical: sp.sm, borderRadius: radius.md, borderWidth: 1 },
  actionBtnText:  { fontSize: 13 },
  bottomNav:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: sp.lg, paddingVertical: sp.md, borderTopWidth: 0.5 },
  navBtn:         { flexDirection: 'row', alignItems: 'center', gap: sp.xs, flex: 1 },
  navBtnRight:    { justifyContent: 'flex-end' },
  navBtnDisabled: { opacity: 0.35 },
  navBtnText:     { fontSize: 14, fontWeight: '500' },
  submitBtn:      { borderRadius: radius.md, paddingHorizontal: sp.xl, paddingVertical: sp.sm + 2 },
  submitBtnText:  { color: '#fff', fontWeight: '600', fontSize: 14 },
});

const p = StyleSheet.create({
  header:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: sp.xl, borderBottomWidth: 0.5 },
  title:      { fontSize: 18, fontWeight: '700' },
  legend:     { padding: sp.lg, borderBottomWidth: 0.5, gap: sp.xs },
  legendRow:  { flexDirection: 'row', alignItems: 'center', gap: sp.sm, paddingVertical: 2 },
  legendDot:  { width: 12, height: 12, borderRadius: 3, borderWidth: 0.5 },
  legendText: { fontSize: 12 },
  grid:       { flexDirection: 'row', flexWrap: 'wrap', padding: sp.lg, gap: sp.sm },
  qBtn:       { width: 48, height: 48, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  qBtnActive: { borderWidth: 2.5 },
  qBtnText:   { fontSize: 13, fontWeight: '600' },
});

const sub = StyleSheet.create({
  overlay:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: sp.xl },
  box:         { borderRadius: radius.xl, padding: sp.xxl, width: '100%' },
  title:       { fontSize: 20, fontWeight: '700', marginBottom: sp.sm },
  desc:        { fontSize: 14, lineHeight: 22, marginBottom: sp.md },
  warning:     { flexDirection: 'row', alignItems: 'center', gap: sp.xs, borderRadius: radius.md, padding: sp.md, marginBottom: sp.lg },
  warningText: { fontSize: 13 },
  confirmBtn:  { borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', marginBottom: sp.sm },
  confirmText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  cancelBtn:   { borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' },
  cancelText:  { fontWeight: '500', fontSize: 15 },
});