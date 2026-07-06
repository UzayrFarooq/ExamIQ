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
import { colors, sp, radius, SUBJECT_CONFIG, DIFF_COLOR } from '../utils/theme';
import { Tag, ProgressBar } from '../components/UI';

// ── Helper: format seconds as MM:SS ───────────────────────────────
function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ─────────────────────────────────────────────────────────────────
// QUESTION PALETTE MODAL
// Shows all questions as a grid, color coded by status
// ─────────────────────────────────────────────────────────────────
function PaletteModal({ visible, questions, current, answers, flagged, visited, onGoTo, onClose }) {

  // Work out the status of each question
  function getStatus(idx) {
    const qid = questions[idx]?.id;
    const isAnswered = answers[qid] !== undefined;
    const isFlagged = flagged[idx];
    if (isAnswered && isFlagged) return 'answeredFlagged';
    if (isAnswered) return 'answered';
    if (isFlagged) return 'flagged';
    if (visited[idx]) return 'visited';
    return 'none';
  }

  // Color for each status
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
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const visitedCount = Object.keys(visited).length;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>

        {/* Header */}
        <View style={palette.header}>
          <Text style={palette.title}>Question Palette</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Legend */}
        <View style={palette.legend}>
          {[
            { color: colors.success,   label: `${answeredCount} Answered` },
            { color: colors.warning,   label: `${flaggedCount} Flagged` },
            { color: colors.purple,    label: 'Answered + Flagged' },
            { color: colors.dangerBg,  label: 'Visited', textColor: colors.danger },
            { color: colors.surfaceAlt,label: 'Not visited' },
          ].map(({ color, label, textColor }) => (
            <View key={label} style={palette.legendRow}>
              <View style={[palette.legendDot, { backgroundColor: color }]} />
              <Text style={[palette.legendText, textColor && { color: textColor }]}>
                {label}
              </Text>
            </View>
          ))}
        </View>

        {/* Grid */}
        <ScrollView contentContainerStyle={palette.grid}>
          {questions.map((_, idx) => {
            const status = getStatus(idx);
            return (
              <TouchableOpacity
                key={idx}
                onPress={() => { onGoTo(idx); onClose(); }}
                style={[
                  palette.qBtn,
                  { backgroundColor: STATUS_BG[status] },
                  current === idx && palette.qBtnActive,
                ]}
                activeOpacity={0.8}
              >
                <Text style={[
                  palette.qBtnText,
                  { color: STATUS_TEXT[status] },
                  current === idx && { color: '#fff' },
                ]}>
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

// ─────────────────────────────────────────────────────────────────
// SUBMIT CONFIRM MODAL
// ─────────────────────────────────────────────────────────────────
function SubmitModal({ visible, answered, total, flagged, onConfirm, onCancel }) {
  const unanswered = total - answered;
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onCancel}
    >
      <View style={submit.overlay}>
        <View style={submit.box}>
          <Text style={submit.title}>Submit test?</Text>
          <Text style={submit.desc}>
            {answered} answered · {flagged} flagged · {unanswered} unanswered
          </Text>

          {unanswered > 0 && (
            <View style={submit.warning}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={colors.warningText}
              />
              <Text style={submit.warningText}>
                {unanswered} question{unanswered > 1 ? 's' : ''} still unanswered
              </Text>
            </View>
          )}

          <TouchableOpacity
            onPress={onConfirm}
            style={submit.confirmBtn}
          >
            <Text style={submit.confirmText}>Yes, submit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onCancel}
            style={submit.cancelBtn}
          >
            <Text style={submit.cancelText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────
// MAIN EXAM SCREEN
// ─────────────────────────────────────────────────────────────────
export default function ExamScreen({ route, navigation }) {
  const { questions, timeLimit, exam, mode, subject } = route.params;

  // ── State ──────────────────────────────────────────────────────
  const [currentIdx, setCurrentIdx]   = useState(0);
  const [answers, setAnswers]         = useState({});
  // answers = { questionId: optionIndex }
  // e.g. { 'p1': 2, 'c3': 0 }

  const [flagged, setFlagged]         = useState({});
  // flagged = { questionIndex: true/false }

  const [visited, setVisited]         = useState({ 0: true });
  // visited = { questionIndex: true }

  const [timeLeft, setTimeLeft]       = useState(timeLimit);
  const [showPalette, setShowPalette] = useState(false);
  const [showSubmit, setShowSubmit]   = useState(false);

  // Tracks time spent per question for behavioral analytics
  const [answerLog, setAnswerLog]     = useState({});
  const qStartTime                    = useRef(Date.now());
  const timerRef                      = useRef(null);

  // For pulsing red timer when < 60 seconds
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // ── Timer ──────────────────────────────────────────────────────
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Cleanup on unmount
    return () => clearInterval(timerRef.current);
  }, []);

  // Pulse animation when time is critical
  useEffect(() => {
    if (timeLeft === 59) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [timeLeft]);

  // ── Log time spent on current question ───────────────────────
  const logTimeOnQuestion = useCallback((idx) => {
    const spent = Math.round((Date.now() - qStartTime.current) / 1000);
    setAnswerLog(prev => ({
      ...prev,
      [idx]: {
        ...(prev[idx] || {}),
        timeSpent: (prev[idx]?.timeSpent || 0) + spent,
      },
    }));
    qStartTime.current = Date.now();
  }, []);

  // ── Navigate to a question ────────────────────────────────────
  const goTo = useCallback((idx) => {
    logTimeOnQuestion(currentIdx);
    setCurrentIdx(idx);
    setVisited(prev => ({ ...prev, [idx]: true }));
  }, [currentIdx, logTimeOnQuestion]);

  // ── Select an answer ──────────────────────────────────────────
  const selectAnswer = (optionIdx) => {
    const q = questions[currentIdx];
    const prevAnswer = answers[q.id];

    setAnswers(prev => ({ ...prev, [q.id]: optionIdx }));

    // Log whether this was a changed answer (for behavioral analysis)
    setAnswerLog(prev => ({
      ...prev,
      [currentIdx]: {
        ...(prev[currentIdx] || {}),
        changed: prevAnswer !== undefined && prevAnswer !== optionIdx,
        firstAnswer: prev[currentIdx]?.firstAnswer ?? optionIdx,
      },
    }));
  };

  // ── Toggle flag ───────────────────────────────────────────────
  const toggleFlag = () => {
    setFlagged(prev => ({ ...prev, [currentIdx]: !prev[currentIdx] }));
  };

  // ── Clear answer ──────────────────────────────────────────────
  const clearAnswer = () => {
    setAnswers(prev => {
      const updated = { ...prev };
      delete updated[questions[currentIdx].id];
      return updated;
    });
  };

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = useCallback(() => {
    clearInterval(timerRef.current);
    logTimeOnQuestion(currentIdx);

    // Calculate results
    let correct = 0, wrong = 0, skipped = 0;
    questions.forEach(q => {
      if (answers[q.id] === undefined) {
        skipped++;
      } else if (answers[q.id] === q.correct) {
        correct++;
      } else {
        wrong++;
      }
    });

    // NEET marking: +4 correct, -1 wrong
    const score    = correct * 4 - wrong;
    const maxScore = questions.length * 4;
    const pct      = Math.round((correct / questions.length) * 100);
    const totalSeconds = timeLimit - timeLeft;

    navigation.replace('Results', {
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
    });
  }, [answers, answerLog, currentIdx, timeLeft, questions]);

  // ── Derived values ────────────────────────────────────────────
  const q             = questions[currentIdx];
  const sc            = SUBJECT_CONFIG[q.subject] || SUBJECT_CONFIG.Physics;
  const answeredCount = Object.keys(answers).length;
  const flaggedCount  = Object.values(flagged).filter(Boolean).length;
  const timeWarning   = timeLeft < 300;  // orange under 5 min
  const timeCritical  = timeLeft < 60;   // red + pulse under 1 min

  const timerColor = timeCritical ? colors.danger
    : timeWarning ? colors.warning
    : colors.textPrimary;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      {/* ── Top Bar ── */}
      <View style={styles.topBar}>

        {/* Close / exit button */}
        <TouchableOpacity
          onPress={() => setShowSubmit(true)}
          style={styles.topBarBtn}
        >
          <Ionicons name="close" size={22} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Timer in center */}
        <View style={styles.topCenter}>
          <Text style={styles.examLabel}>{exam} · {mode}</Text>
          <Animated.View style={{ transform: [{ scale: timeCritical ? pulseAnim : 1 }] }}>
            <Text style={[styles.timer, { color: timerColor }]}>
              {formatTime(timeLeft)}
            </Text>
          </Animated.View>
        </View>

        {/* Palette button */}
        <TouchableOpacity
          onPress={() => setShowPalette(true)}
          style={styles.topBarBtn}
        >
          <Ionicons name="grid-outline" size={22} color={colors.textSecondary} />
        </TouchableOpacity>

      </View>

      {/* ── Progress Strip ── */}
      {/* Thin bar showing how many questions answered */}
      <View style={styles.progressStrip}>
        <ProgressBar
          value={answeredCount}
          max={questions.length}
          color={colors.success}
          height={3}
          style={{ flex: 1 }}
        />
        <Text style={styles.progressText}>
          {currentIdx + 1}/{questions.length}
        </Text>
      </View>

      {/* ── Question Area ── */}
      <ScrollView
        style={styles.qScroll}
        contentContainerStyle={styles.qContent}
        showsVerticalScrollIndicator={false}
      >

        {/* Tags row */}
        <View style={styles.tagRow}>
          <Tag label={q.subject} bg={sc.bg} color={sc.text} />
          <View style={{ width: sp.sm }} />
          <Tag label={q.topic} bg={colors.surfaceAlt} color={colors.textSecondary} />
          <View style={{ width: sp.sm }} />
          <Tag
            label={q.difficulty}
            bg={DIFF_COLOR[q.difficulty] + '25'}
            color={DIFF_COLOR[q.difficulty]}
          />
          {flagged[currentIdx] && (
            <>
              <View style={{ width: sp.sm }} />
              <Tag label="Flagged" bg={colors.warningBg} color={colors.warningText} />
            </>
          )}
        </View>

        {/* Question number */}
        <Text style={styles.qNumber}>Question {currentIdx + 1}</Text>

        {/* Question text */}
        <Text style={styles.qText}>{q.question}</Text>

        {/* Options */}
        <View style={styles.optionsList}>
          {q.options.map((option, i) => {
            const isSelected = answers[q.id] === i;
            return (
              <TouchableOpacity
                key={i}
                onPress={() => selectAnswer(i)}
                style={[
                  styles.option,
                  isSelected && styles.optionSelected,
                ]}
                activeOpacity={0.75}
              >
                {/* Option letter badge */}
                <View style={[
                  styles.optionBadge,
                  isSelected && styles.optionBadgeSelected,
                ]}>
                  <Text style={[
                    styles.optionBadgeText,
                    isSelected && { color: '#fff' },
                  ]}>
                    {String.fromCharCode(65 + i)}
                  </Text>
                </View>

                {/* Option text */}
                <Text style={[
                  styles.optionText,
                  isSelected && { color: colors.accent },
                ]}>
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Flag / Clear actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            onPress={toggleFlag}
            style={[
              styles.actionBtn,
              flagged[currentIdx] && {
                backgroundColor: colors.warningBg,
                borderColor: colors.warning,
              },
            ]}
          >
            <Ionicons
              name={flagged[currentIdx] ? 'flag' : 'flag-outline'}
              size={15}
              color={flagged[currentIdx] ? colors.warning : colors.textSecondary}
            />
            <Text style={[
              styles.actionBtnText,
              flagged[currentIdx] && { color: colors.warning },
            ]}>
              {flagged[currentIdx] ? 'Unflag' : 'Flag for review'}
            </Text>
          </TouchableOpacity>

          {answers[q.id] !== undefined && (
            <TouchableOpacity
              onPress={clearAnswer}
              style={styles.actionBtn}
            >
              <Ionicons
                name="backspace-outline"
                size={15}
                color={colors.textSecondary}
              />
              <Text style={styles.actionBtnText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

      </ScrollView>

      {/* ── Bottom Navigation ── */}
      <View style={styles.bottomNav}>

        <TouchableOpacity
          onPress={() => goTo(Math.max(0, currentIdx - 1))}
          disabled={currentIdx === 0}
          style={[
            styles.navBtn,
            currentIdx === 0 && styles.navBtnDisabled,
          ]}
        >
          <Ionicons
            name="arrow-back"
            size={18}
            color={currentIdx === 0 ? colors.textMuted : colors.textPrimary}
          />
          <Text style={[
            styles.navBtnText,
            currentIdx === 0 && { color: colors.textMuted },
          ]}>
            Previous
          </Text>
        </TouchableOpacity>

        {/* Submit button in the middle */}
        <TouchableOpacity
          onPress={() => setShowSubmit(true)}
          style={styles.submitBtn}
        >
          <Text style={styles.submitBtnText}>Submit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => goTo(Math.min(questions.length - 1, currentIdx + 1))}
          disabled={currentIdx === questions.length - 1}
          style={[
            styles.navBtn,
            styles.navBtnRight,
            currentIdx === questions.length - 1 && styles.navBtnDisabled,
          ]}
        >
          <Text style={[
            styles.navBtnText,
            currentIdx === questions.length - 1 && { color: colors.textMuted },
          ]}>
            Next
          </Text>
          <Ionicons
            name="arrow-forward"
            size={18}
            color={currentIdx === questions.length - 1 ? colors.textMuted : colors.textPrimary}
          />
        </TouchableOpacity>

      </View>

      {/* ── Palette Modal ── */}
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

      {/* ── Submit Confirm Modal ── */}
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

// ─────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surface,
  },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: sp.lg,
    paddingVertical: sp.md,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  topBarBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCenter: {
    alignItems: 'center',
  },
  examLabel: {
    fontSize: 11,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  timer: {
    fontSize: 24,
    fontWeight: '700',
  },

  // Progress strip
  progressStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sp.sm,
    paddingHorizontal: sp.lg,
    paddingVertical: sp.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  progressText: {
    fontSize: 11,
    color: colors.textMuted,
    minWidth: 40,
    textAlign: 'right',
  },

  // Question scroll
  qScroll: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  qContent: {
    padding: sp.xl,
    paddingBottom: 40,
  },

  // Tags
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: sp.lg,
  },

  // Question
  qNumber: {
    fontSize: 12,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: sp.sm,
  },
  qText: {
    fontSize: 15,
    lineHeight: 26,
    color: colors.textPrimary,
    fontWeight: '400',
    marginBottom: sp.xl,
  },

  // Options
  optionsList: {
    gap: sp.md,
    marginBottom: sp.xl,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: sp.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: sp.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.accent,
    backgroundColor: '#f0f5ff',
  },
  optionBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    flexShrink: 0,
  },
  optionBadgeSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  optionBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  optionText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textPrimary,
    flex: 1,
    paddingTop: 3,
  },

  // Actions
  actionRow: {
    flexDirection: 'row',
    gap: sp.sm,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sp.xs,
    paddingHorizontal: sp.md,
    paddingVertical: sp.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionBtnText: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  // Bottom nav
  bottomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: sp.lg,
    paddingVertical: sp.md,
    backgroundColor: colors.surface,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sp.xs,
    flex: 1,
  },
  navBtnRight: {
    justifyContent: 'flex-end',
  },
  navBtnDisabled: {
    opacity: 0.35,
  },
  navBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  submitBtn: {
    backgroundColor: colors.danger,
    borderRadius: radius.md,
    paddingHorizontal: sp.xl,
    paddingVertical: sp.sm + 2,
  },
  submitBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

// ── Palette styles ─────────────────────────────────────────────
const palette = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: sp.xl,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  legend: {
    padding: sp.lg,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
    gap: sp.xs,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sp.sm,
    paddingVertical: 2,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  legendText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: sp.lg,
    gap: sp.sm,
  },
  qBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qBtnActive: {
    borderWidth: 2.5,
    borderColor: colors.accent,
  },
  qBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

// ── Submit modal styles ────────────────────────────────────────
const submit = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: sp.xl,
  },
  box: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: sp.xxl,
    width: '100%',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: sp.sm,
  },
  desc: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: sp.md,
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sp.xs,
    backgroundColor: colors.warningBg,
    borderRadius: radius.md,
    padding: sp.md,
    marginBottom: sp.lg,
  },
  warningText: {
    fontSize: 13,
    color: colors.warningText,
  },
  confirmBtn: {
    backgroundColor: colors.danger,
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: sp.sm,
  },
  confirmText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  cancelBtn: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: {
    color: colors.textPrimary,
    fontWeight: '500',
    fontSize: 15,
  },
});