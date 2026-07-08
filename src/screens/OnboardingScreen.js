import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sp, radius } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

const EXAM_OPTIONS = [
  { id: 'NEET', label: 'NEET', desc: 'Medical entrance',     icon: 'medkit-outline' },
  { id: 'JEE',  label: 'JEE',  desc: 'Engineering entrance', icon: 'construct-outline' },
  { id: 'CUET', label: 'CUET', desc: 'Central university',   icon: 'school-outline' },
  { id: 'GATE', label: 'GATE', desc: 'Postgraduate tech',    icon: 'hardware-chip-outline' },
  { id: 'CAT',  label: 'CAT',  desc: 'MBA entrance',         icon: 'briefcase-outline' },
  { id: 'UPSC', label: 'UPSC', desc: 'Civil services',       icon: 'globe-outline' },
];

const YEAR_OPTIONS   = ['2025', '2026', '2027'];
const TARGET_OPTIONS = [
  { id: '600', label: '600+', desc: 'Good college',    color: '#1baf7a' },
  { id: '550', label: '550+', desc: 'State quota',     color: '#2a78d6' },
  { id: '500', label: '500+', desc: 'Private college', color: '#eda100' },
  { id: '450', label: '450+', desc: 'Just qualify',    color: '#e34948' },
];

function SlideWelcome() {
  const { colors } = useTheme();
  return (
    <View style={[sl.container]}>
      <Text style={{ fontSize: 64, marginBottom: sp.xl }}>🎯</Text>
      <Text style={[sl.title, { color: colors.textPrimary }]}>Welcome to ExamIQ</Text>
      <Text style={[sl.desc, { color: colors.textSecondary }]}>
        The smartest way to prepare for competitive exams. We diagnose exactly where you stand and predict your exam-day performance.
      </Text>
      <View style={sl.featureList}>
        {[
          { icon: 'analytics-outline',   text: 'AI-powered readiness score' },
          { icon: 'bulb-outline',        text: 'Behavioral pattern detection' },
          { icon: 'trending-up-outline', text: 'Score forecast with confidence ranges' },
          { icon: 'trophy-outline',      text: 'National leaderboard ranking' },
        ].map(({ icon, text }) => (
          <View key={text} style={[sl.featureRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[sl.featureIcon, { backgroundColor: colors.accentLight }]}>
              <Ionicons name={icon} size={18} color={colors.accent} />
            </View>
            <Text style={[sl.featureText, { color: colors.textPrimary }]}>{text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function SlideName({ name, setName }) {
  const { colors } = useTheme();
  const initials = name.trim().split(' ').map(w => w[0]?.toUpperCase() || '').slice(0, 2).join('');
  return (
    <View style={sl.container}>
      <Text style={{ fontSize: 64, marginBottom: sp.xl }}>👋</Text>
      <Text style={[sl.title, { color: colors.textPrimary }]}>What's your name?</Text>
      <Text style={[sl.desc, { color: colors.textSecondary }]}>We'll personalise your dashboard and leaderboard profile.</Text>
      <View style={[{ alignItems: 'center', marginBottom: sp.xl }]}>
        <View style={[{ width: 80, height: 80, borderRadius: 40, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: sp.sm }]}>
          <Text style={{ fontSize: 28, fontWeight: '700', color: '#fff' }}>{initials || '?'}</Text>
        </View>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>Your profile avatar</Text>
      </View>
      <TextInput
        style={[sl.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.textPrimary }]}
        value={name}
        onChangeText={setName}
        placeholder="Enter your full name"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="words"
        autoFocus
      />
    </View>
  );
}

function SlideExam({ targetExam, setTargetExam }) {
  const { colors } = useTheme();
  return (
    <View style={sl.container}>
      <Text style={{ fontSize: 64, marginBottom: sp.xl }}>📚</Text>
      <Text style={[sl.title, { color: colors.textPrimary }]}>Which exam are you targeting?</Text>
      <Text style={[sl.desc, { color: colors.textSecondary }]}>This helps us show the right questions, cutoffs, and rank predictions.</Text>
      <View style={sl.optionGrid}>
        {EXAM_OPTIONS.map(exam => (
          <TouchableOpacity
            key={exam.id}
            onPress={() => setTargetExam(exam.id)}
            style={[sl.examOption, { backgroundColor: targetExam === exam.id ? colors.accentLight : colors.surfaceAlt, borderColor: targetExam === exam.id ? colors.accent : colors.border }]}
            activeOpacity={0.8}
          >
            <Ionicons name={exam.icon} size={24} color={targetExam === exam.id ? colors.accent : colors.textSecondary} />
            <Text style={[sl.examLabel, { color: targetExam === exam.id ? colors.accent : colors.textPrimary }, targetExam === exam.id && { fontWeight: '700' }]}>{exam.label}</Text>
            <Text style={[sl.examDesc, { color: colors.textMuted }]}>{exam.desc}</Text>
            {targetExam === exam.id && (
              <View style={[sl.checkmark, { backgroundColor: colors.accent }]}>
                <Ionicons name="checkmark" size={12} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function SlideGoal({ targetYear, setTargetYear, targetScore, setTargetScore }) {
  const { colors } = useTheme();
  return (
    <View style={sl.container}>
      <Text style={{ fontSize: 64, marginBottom: sp.xl }}>🏆</Text>
      <Text style={[sl.title, { color: colors.textPrimary }]}>Set your goal</Text>
      <Text style={[sl.desc, { color: colors.textSecondary }]}>Tell us when your exam is and what score you're aiming for.</Text>
      <Text style={[sl.label, { color: colors.textSecondary }]}>Exam Year</Text>
      <View style={{ flexDirection: 'row', gap: sp.sm, marginBottom: sp.xl, width: '100%' }}>
        {YEAR_OPTIONS.map(year => (
          <TouchableOpacity
            key={year}
            onPress={() => setTargetYear(year)}
            style={[sl.yearBtn, { borderColor: colors.border, backgroundColor: targetYear === year ? colors.primary : colors.surfaceAlt }]}
            activeOpacity={0.8}
          >
            <Text style={[sl.yearText, { color: targetYear === year ? colors.bg : colors.textSecondary }, targetYear === year && { fontWeight: '700' }]}>{year}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[sl.label, { color: colors.textSecondary }]}>Target Score</Text>
      <View style={sl.optionGrid}>
        {TARGET_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.id}
            onPress={() => setTargetScore(opt.id)}
            style={[sl.targetBtn, { backgroundColor: colors.surfaceAlt, borderColor: targetScore === opt.id ? opt.color : colors.border }, targetScore === opt.id && { backgroundColor: opt.color + '15' }]}
            activeOpacity={0.8}
          >
            <Text style={[sl.targetScore, { color: targetScore === opt.id ? opt.color : colors.textPrimary }]}>{opt.label}</Text>
            <Text style={[sl.targetDesc, { color: colors.textMuted }]}>{opt.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function SlideReady({ name, targetExam, targetYear, targetScore }) {
  const { colors } = useTheme();
  return (
    <View style={sl.container}>
      <Text style={{ fontSize: 64, marginBottom: sp.xl }}>🚀</Text>
      <Text style={[sl.title, { color: colors.textPrimary }]}>You're all set, {name.split(' ')[0] || 'there'}!</Text>
      <Text style={[sl.desc, { color: colors.textSecondary }]}>Here's your goal. We'll track every test and tell you exactly where you stand.</Text>
      <View style={[sl.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {[
          { icon: 'person-outline',   label: 'Name',         value: name },
          { icon: 'school-outline',   label: 'Target exam',  value: targetExam },
          { icon: 'calendar-outline', label: 'Exam year',    value: targetYear },
          { icon: 'trophy-outline',   label: 'Target score', value: `${targetScore}+ marks` },
        ].map(({ icon, label, value }) => (
          <View key={label} style={[sl.summaryRow, { borderBottomColor: colors.border }]}>
            <View style={[sl.summaryIcon, { backgroundColor: colors.accentLight }]}>
              <Ionicons name={icon} size={16} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[sl.summaryLabel, { color: colors.textMuted }]}>{label}</Text>
              <Text style={[sl.summaryValue, { color: colors.textPrimary }]}>{value}</Text>
            </View>
          </View>
        ))}
      </View>
      <Text style={[sl.hint, { color: colors.textMuted }]}>You can change these anytime from your Profile tab</Text>
    </View>
  );
}

const sl = StyleSheet.create({
  container:   { width, paddingHorizontal: sp.xl, paddingTop: sp.xl, alignItems: 'center' },
  title:       { fontSize: 26, fontWeight: '700', textAlign: 'center', marginBottom: sp.md },
  desc:        { fontSize: 15, textAlign: 'center', lineHeight: 24, marginBottom: sp.xl },
  featureList: { width: '100%', gap: sp.md },
  featureRow:  { flexDirection: 'row', alignItems: 'center', gap: sp.md, borderRadius: radius.lg, padding: sp.md, borderWidth: 0.5 },
  featureIcon: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  featureText: { fontSize: 14, fontWeight: '500' },
  input:       { width: '100%', borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: sp.lg, paddingVertical: sp.md + 2, fontSize: 16, textAlign: 'center' },
  optionGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: sp.sm, width: '100%' },
  examOption:  { width: '47%', padding: sp.md, borderRadius: radius.lg, borderWidth: 1.5, alignItems: 'center', gap: sp.xs, position: 'relative' },
  examLabel:   { fontSize: 16, fontWeight: '600' },
  examDesc:    { fontSize: 11, textAlign: 'center' },
  checkmark:   { position: 'absolute', top: sp.sm, right: sp.sm, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  label:       { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: sp.sm, alignSelf: 'flex-start' },
  yearBtn:     { flex: 1, paddingVertical: sp.md, borderRadius: radius.md, borderWidth: 1.5, alignItems: 'center' },
  yearText:    { fontSize: 15, fontWeight: '500' },
  targetBtn:   { width: '47%', padding: sp.md, borderRadius: radius.lg, borderWidth: 1.5, alignItems: 'center', gap: sp.xs },
  targetScore: { fontSize: 20, fontWeight: '700' },
  targetDesc:  { fontSize: 12 },
  summaryCard: { width: '100%', borderRadius: radius.lg, borderWidth: 1, overflow: 'hidden', marginBottom: sp.lg },
  summaryRow:  { flexDirection: 'row', alignItems: 'center', padding: sp.lg, borderBottomWidth: 0.5, gap: sp.md },
  summaryIcon: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  summaryLabel:{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryValue:{ fontSize: 15, fontWeight: '600', marginTop: 2 },
  hint:        { fontSize: 12, textAlign: 'center' },
});

export default function OnboardingScreen({ onComplete }) {
  const { colors } = useTheme();
  const { updateProfile } = useApp();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [name,         setName]         = useState('');
  const [targetExam,   setTargetExam]   = useState('NEET');
  const [targetYear,   setTargetYear]   = useState('2025');
  const [targetScore,  setTargetScore]  = useState('600');
  const scrollRef = useRef(null);
  const TOTAL_SLIDES = 5;

  const canGoNext = () => {
    if (currentSlide === 1 && name.trim().length < 2) return false;
    return true;
  };

  const goNext = () => {
    if (!canGoNext()) return;
    if (currentSlide < TOTAL_SLIDES - 1) {
      const next = currentSlide + 1;
      setCurrentSlide(next);
      scrollRef.current?.scrollTo({ x: next * width, animated: true });
    } else {
      handleComplete();
    }
  };

  const goBack = () => {
    if (currentSlide > 0) {
      const prev = currentSlide - 1;
      setCurrentSlide(prev);
      scrollRef.current?.scrollTo({ x: prev * width, animated: true });
    }
  };

  const handleComplete = () => {
    updateProfile({ name: name.trim() || 'Student', targetExam, targetYear, targetScore });
    onComplete();
  };

  const isLastSlide  = currentSlide === TOTAL_SLIDES - 1;
  const isFirstSlide = currentSlide === 0;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>

      {!isLastSlide && (
        <TouchableOpacity onPress={handleComplete} style={s.skipBtn}>
          <Text style={[s.skipText, { color: colors.textMuted }]}>Skip</Text>
        </TouchableOpacity>
      )}

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView ref={scrollRef} horizontal pagingEnabled scrollEnabled={false} showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ paddingTop: sp.xl }}>
          <SlideWelcome />
          <SlideName name={name} setName={setName} />
          <SlideExam targetExam={targetExam} setTargetExam={setTargetExam} />
          <SlideGoal targetYear={targetYear} setTargetYear={setTargetYear} targetScore={targetScore} setTargetScore={setTargetScore} />
          <SlideReady name={name} targetExam={targetExam} targetYear={targetYear} targetScore={targetScore} />
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[s.bottomBar, { backgroundColor: colors.bg, borderTopColor: colors.border }]}>
        <View style={s.dots}>
          {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
            <View key={i} style={[s.dot, { backgroundColor: colors.border }, i === currentSlide && { width: 24, backgroundColor: colors.accent }]} />
          ))}
        </View>
        <View style={s.btnRow}>
          {!isFirstSlide && (
            <TouchableOpacity onPress={goBack} style={[s.backBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}>
              <Ionicons name="arrow-back" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={goNext}
            disabled={!canGoNext()}
            style={[s.nextBtn, { backgroundColor: colors.primary }, isFirstSlide && { flex: 1 }, !canGoNext() && { opacity: 0.4 }]}
            activeOpacity={0.85}
          >
            <Text style={[s.nextBtnText, { color: colors.bg }]}>{isLastSlide ? "Let's go 🚀" : 'Continue'}</Text>
            {!isLastSlide && <Ionicons name="arrow-forward" size={18} color={colors.bg} />}
          </TouchableOpacity>
        </View>
        {currentSlide === 1 && name.trim().length < 2 && (
          <Text style={[s.hint, { color: colors.textMuted }]}>Enter at least 2 characters to continue</Text>
        )}
      </View>

    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1 },
  skipBtn:    { position: 'absolute', top: 56, right: sp.xl, zIndex: 10, paddingHorizontal: sp.md, paddingVertical: sp.xs },
  skipText:   { fontSize: 14, fontWeight: '500' },
  bottomBar:  { paddingHorizontal: sp.xl, paddingBottom: sp.xl, paddingTop: sp.md, borderTopWidth: 0.5 },
  dots:       { flexDirection: 'row', justifyContent: 'center', gap: sp.sm, marginBottom: sp.lg },
  dot:        { width: 8, height: 8, borderRadius: 4 },
  btnRow:     { flexDirection: 'row', gap: sp.sm },
  backBtn:    { width: 50, height: 50, borderRadius: radius.lg, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  nextBtn:    { flex: 1, height: 50, borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: sp.sm },
  nextBtnText:{ fontSize: 15, fontWeight: '700' },
  hint:       { fontSize: 12, textAlign: 'center', marginTop: sp.sm },
});