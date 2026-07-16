import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sp, radius, SUBJECT_CONFIG } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { Card, SectionLabel, ProgressBar, PrimaryButton, SecondaryButton } from '../components/UI';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const EXAM_OPTIONS = [
  { id: 'NEET', label: 'NEET', desc: 'Medical entrance',     icon: 'medkit-outline' },
  { id: 'JEE',  label: 'JEE',  desc: 'Engineering entrance', icon: 'construct-outline' },
  { id: 'CUET', label: 'CUET', desc: 'Central university',   icon: 'school-outline' },
  { id: 'GATE', label: 'GATE', desc: 'Postgraduate tech',    icon: 'hardware-chip-outline' },
  { id: 'CAT',  label: 'CAT',  desc: 'MBA entrance',         icon: 'briefcase-outline' },
  { id: 'UPSC', label: 'UPSC', desc: 'Civil services',       icon: 'globe-outline' },
];

const YEAR_OPTIONS = ['2025', '2026', '2027'];

function EditProfileModal({ visible, profile, onSave, onClose }) {
  const { colors } = useTheme();
  const [name,        setName]        = useState(profile.name);
  const [targetExam,  setTargetExam]  = useState(profile.targetExam);
  const [targetYear,  setTargetYear]  = useState(profile.targetYear);
  const [targetScore, setTargetScore] = useState(profile.targetScore);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), targetExam, targetYear, targetScore });
    onClose();
  };

  const initials = name.trim().split(' ').map(w => w[0]?.toUpperCase() || '').slice(0, 2).join('');

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: sp.xl }} showsVerticalScrollIndicator={false}>

            <View style={[m.header]}>
              <Text style={[m.title, { color: colors.textPrimary }]}>Edit Profile</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={[m.avatarRow, { backgroundColor: colors.surfaceAlt }]}>
              <View style={[m.avatar, { backgroundColor: colors.accent }]}>
                <Text style={m.avatarText}>{initials || '?'}</Text>
              </View>
              <Text style={[m.avatarHint, { color: colors.textSecondary }]}>Auto-generated from your name</Text>
            </View>

            <Text style={[m.label, { color: colors.textSecondary }]}>Full Name</Text>
            <TextInput
              style={[m.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.textPrimary }]}
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
            />

            <Text style={[m.label, { color: colors.textSecondary }]}>Target Exam</Text>
            <View style={m.optionGrid}>
              {EXAM_OPTIONS.map(exam => (
                <TouchableOpacity
                  key={exam.id}
                  onPress={() => setTargetExam(exam.id)}
                  style={[m.examOption, { backgroundColor: colors.surfaceAlt, borderColor: targetExam === exam.id ? colors.accent : colors.border }, targetExam === exam.id && { backgroundColor: colors.accentLight }]}
                  activeOpacity={0.8}
                >
                  <Ionicons name={exam.icon} size={20} color={targetExam === exam.id ? colors.accent : colors.textSecondary} />
                  <Text style={[m.examLabel, { color: targetExam === exam.id ? colors.accent : colors.textPrimary }, targetExam === exam.id && { fontWeight: '600' }]}>{exam.label}</Text>
                  <Text style={[m.examDesc, { color: colors.textMuted }]}>{exam.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[m.label, { color: colors.textSecondary }]}>Exam Year</Text>
            <View style={{ flexDirection: 'row', gap: sp.sm, marginBottom: sp.lg }}>
              {YEAR_OPTIONS.map(year => (
                <TouchableOpacity
                  key={year}
                  onPress={() => setTargetYear(year)}
                  style={[m.yearBtn, { borderColor: colors.border, backgroundColor: targetYear === year ? colors.primary : colors.surfaceAlt }]}
                  activeOpacity={0.8}
                >
                  <Text style={[m.yearText, { color: targetYear === year ? colors.bg : colors.textSecondary }, targetYear === year && { fontWeight: '700' }]}>{year}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[m.label, { color: colors.textSecondary }]}>Target Score (out of 720)</Text>
            <TextInput
              style={[m.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.textPrimary }]}
              value={targetScore}
              onChangeText={setTargetScore}
              placeholder="e.g. 650"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              maxLength={3}
            />

            <PrimaryButton label="Save Profile" onPress={handleSave} style={{ marginTop: sp.lg }} />
            <SecondaryButton label="Cancel" onPress={onClose} style={{ marginTop: sp.sm }} />

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

export default function ProfileScreen() {
  const { colors, isDark, themeMode, toggleTheme } = useTheme();
  const { history, profile, updateProfile, clearAllData, getERCS } = useApp();
  const { signOut } = useAuth();
  const [showEdit, setShowEdit] = useState(false);

  const ercs          = getERCS();
  const totalTests    = history.length;
  const totalCorrect  = history.reduce((s, h) => s + h.correct, 0);
  const totalWrong    = history.reduce((s, h) => s + h.wrong, 0);
  const totalSkipped  = history.reduce((s, h) => s + h.skipped, 0);
  const totalMarks    = history.reduce((s, h) => s + h.score, 0);
  const avgPct        = totalTests > 0 ? Math.round(history.reduce((s, h) => s + h.pct, 0) / totalTests) : 0;
  const bestPct       = totalTests > 0 ? Math.max(...history.map(h => h.pct)) : 0;
  const targetScore   = parseInt(profile.targetScore) || 650;
  const projectedScore = Math.max(0, Math.min(720, Math.round(avgPct * 7.2)));
  const targetProgress = Math.min(100, Math.round((projectedScore / targetScore) * 100));

  const ercsColor = !ercs ? colors.textMuted : ercs >= 800 ? colors.success : ercs >= 700 ? colors.accent : ercs >= 600 ? colors.warning : colors.danger;
  const ercsLabel = !ercs ? 'Take a test to unlock' : ercs >= 800 ? 'Elite Candidate' : ercs >= 700 ? 'Good Candidate' : ercs >= 600 ? 'Average Candidate' : 'Needs Improvement';

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <StatusBar barStyle={colors.bg === '#f5f5f4' ? 'dark-content' : 'light-content'} />

      <View style={[s.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[s.headerTitle, { color: colors.textPrimary }]}>Profile</Text>
        <TouchableOpacity onPress={() => setShowEdit(true)} style={[s.editBtn, { backgroundColor: colors.accentLight }]}>
          <Ionicons name="pencil-outline" size={18} color={colors.accent} />
          <Text style={[s.editBtnText, { color: colors.accent }]}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        {/* Profile Card */}
        <View style={[s.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[s.bigAvatar, { backgroundColor: colors.accent }]}>
            <Text style={s.bigAvatarText}>{profile.avatar}</Text>
          </View>
          <Text style={[s.profileName, { color: colors.textPrimary }]}>{profile.name}</Text>
          <View style={s.profileBadgeRow}>
            {[
              { icon: 'school-outline',   text: profile.targetExam },
              { icon: 'calendar-outline', text: profile.targetYear },
              { icon: 'trophy-outline',   text: `Target: ${profile.targetScore}` },
            ].map(({ icon, text }) => (
              <View key={text} style={[s.profileBadge, { backgroundColor: colors.accentLight }]}>
                <Ionicons name={icon} size={13} color={colors.accent} />
                <Text style={[s.profileBadgeText, { color: colors.accent }]}>{text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ERCS */}
        <Card>
          <SectionLabel>Exam Readiness Score</SectionLabel>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ fontSize: 40, fontWeight: '700', color: ercsColor }}>
                {ercs || '–'}<Text style={{ fontSize: 16, color: colors.textMuted, fontWeight: '400' }}>/900</Text>
              </Text>
              <Text style={{ fontSize: 13, fontWeight: '500', color: ercsColor, marginTop: 4 }}>{ercsLabel}</Text>
            </View>
            {ercs && (
              <View style={[s.ercsCircle, { borderColor: ercsColor }]}>
                <Text style={[s.ercsCircleText, { color: ercsColor }]}>{Math.round((ercs - 300) / 6)}%</Text>
                <Text style={{ fontSize: 10, color: colors.textMuted }}>ready</Text>
              </View>
            )}
          </View>
          {ercs && <ProgressBar value={ercs - 300} max={600} color={ercsColor} height={6} style={{ marginTop: sp.md }} />}
        </Card>

        {/* Target Progress */}
        <Card>
          <SectionLabel>Target Progress</SectionLabel>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={[s.targetLabel, { color: colors.textPrimary }]}>Projected vs Target</Text>
              <Text style={[s.targetSub, { color: colors.textSecondary }]}>{projectedScore} projected · {targetScore} target</Text>
            </View>
            <Text style={{ fontSize: 22, fontWeight: '700', color: targetProgress >= 100 ? colors.success : targetProgress >= 70 ? colors.warning : colors.danger }}>
              {targetProgress}%
            </Text>
          </View>
          <ProgressBar value={projectedScore} max={targetScore} color={targetProgress >= 100 ? colors.success : targetProgress >= 70 ? colors.warning : colors.danger} height={8} style={{ marginTop: sp.sm }} />
          <Text style={{ fontSize: 12, color: targetProgress >= 100 ? colors.successText : colors.textMuted, marginTop: sp.sm, textAlign: 'right' }}>
            {totalTests === 0 ? 'Take a test to see progress' : targetProgress >= 100 ? '🎉 On track to hit your target!' : `${targetScore - projectedScore} marks gap remaining`}
          </Text>
        </Card>

        {/* Stats Grid */}
        <Card>
          <SectionLabel>Overall Stats</SectionLabel>
          <View style={s.statsGrid}>
            {[
              { label: 'Tests taken',   value: totalTests,    color: colors.accent },
              { label: 'Avg accuracy',  value: `${avgPct}%`,  color: avgPct >= 60 ? colors.success : avgPct >= 40 ? colors.warning : colors.danger },
              { label: 'Best accuracy', value: `${bestPct}%`, color: colors.success },
              { label: 'Total marks',   value: totalMarks,    color: colors.accent },
              { label: 'Total correct', value: totalCorrect,  color: colors.success },
              { label: 'Total wrong',   value: totalWrong,    color: colors.danger },
            ].map(({ label, value, color }) => (
              <View key={label} style={[s.statBox, { backgroundColor: colors.surfaceAlt }]}>
                <Text style={[s.statLabel, { color: colors.textMuted }]}>{label}</Text>
                <Text style={[s.statValue, { color }]}>{value}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Answer Breakdown */}
        {totalTests > 0 && (
          <Card>
            <SectionLabel>Answer Breakdown</SectionLabel>
            {[
              { icon: 'checkmark-circle-outline', label: 'Correct', value: totalCorrect, total: totalCorrect + totalWrong + totalSkipped, color: colors.success },
              { icon: 'close-circle-outline',     label: 'Wrong',   value: totalWrong,   total: totalCorrect + totalWrong + totalSkipped, color: colors.danger },
              { icon: 'remove-circle-outline',    label: 'Skipped', value: totalSkipped, total: totalCorrect + totalWrong + totalSkipped, color: colors.textMuted },
            ].map(({ icon, label, value, total, color }) => {
              const p = total > 0 ? Math.round((value / total) * 100) : 0;
              return (
                <View key={label} style={[s.breakdownRow, { borderBottomColor: colors.border }]}>
                  <Ionicons name={icon} size={18} color={color} />
                  <Text style={[s.breakdownLabel, { color: colors.textSecondary }]}>{label}</Text>
                  <View style={{ flex: 1, marginHorizontal: sp.md }}>
                    <ProgressBar value={value} max={total} color={color} height={5} />
                  </View>
                  <Text style={[s.breakdownValue, { color }]}>{value} ({p}%)</Text>
                </View>
              );
            })}
          </Card>
        )}

        {/* Theme Toggle */}
        <Card>
          <SectionLabel>Appearance</SectionLabel>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: sp.md }}>
              <View style={[s.themeIcon, { backgroundColor: colors.surfaceAlt }]}>
                <Ionicons name={isDark ? 'moon' : 'sunny'} size={18} color={colors.accent} />
              </View>
              <View>
                <Text style={{ fontSize: 14, fontWeight: '500', color: colors.textPrimary }}>
                  {themeMode === 'system' ? 'System default' : themeMode === 'dark' ? 'Dark mode' : 'Light mode'}
                </Text>
                <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 1 }}>Tap to cycle through modes</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={toggleTheme}
              style={[s.themeBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
            >
              <Text style={{ fontSize: 13, color: colors.accent, fontWeight: '600' }}>
                {themeMode === 'system' ? '⚙ System' : themeMode === 'dark' ? '🌙 Dark' : '☀ Light'}
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Reset */}
       <TouchableOpacity onPress={clearAllData} style={s.resetBtn}>
        <Ionicons name="trash-outline" size={16} color={colors.danger} />
        <Text style={[s.resetBtnText, { color: colors.danger }]}>Reset all data</Text>
       </TouchableOpacity>

       <TouchableOpacity
         onPress={signOut}
         style={[s.resetBtn, { marginTop: 0 }]}
       >
        <Ionicons name="log-out-outline" size={16} color={colors.textSecondary} />
        <Text style={[s.resetBtnText, { color: colors.textSecondary }]}>Sign out</Text>
      </TouchableOpacity>

      </ScrollView>

      <EditProfileModal
        visible={showEdit}
        profile={profile}
        onSave={updateProfile}
        onClose={() => setShowEdit(false)}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:             { flex: 1 },
  header:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: sp.xl, paddingVertical: sp.lg, borderBottomWidth: 0.5 },
  headerTitle:      { fontSize: 20, fontWeight: '700' },
  editBtn:          { flexDirection: 'row', alignItems: 'center', gap: sp.xs, paddingHorizontal: sp.md, paddingVertical: sp.sm, borderRadius: radius.full },
  editBtnText:      { fontSize: 13, fontWeight: '600' },
  scroll:           { flex: 1 },
  content:          { padding: sp.xl },
  profileCard:      { borderRadius: radius.lg, padding: sp.xl, alignItems: 'center', borderWidth: 0.5, marginBottom: sp.md },
  bigAvatar:        { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: sp.md },
  bigAvatarText:    { fontSize: 28, fontWeight: '700', color: '#fff' },
  profileName:      { fontSize: 22, fontWeight: '700', marginBottom: sp.md },
  profileBadgeRow:  { flexDirection: 'row', gap: sp.sm, flexWrap: 'wrap', justifyContent: 'center' },
  profileBadge:     { flexDirection: 'row', alignItems: 'center', gap: sp.xs, paddingHorizontal: sp.md, paddingVertical: sp.xs, borderRadius: radius.full },
  profileBadgeText: { fontSize: 12, fontWeight: '500' },
  ercsCircle:       { width: 64, height: 64, borderRadius: 32, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  ercsCircleText:   { fontSize: 16, fontWeight: '700' },
  targetLabel:      { fontSize: 14, fontWeight: '500' },
  targetSub:        { fontSize: 12, marginTop: 2 },
  statsGrid:        { flexDirection: 'row', flexWrap: 'wrap', gap: sp.sm },
  statBox:          { borderRadius: radius.md, padding: sp.md, minWidth: '30%', flex: 1 },
  statLabel:        { fontSize: 10, marginBottom: 4 },
  statValue:        { fontSize: 18, fontWeight: '700' },
  breakdownRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: sp.sm + 2, borderBottomWidth: 0.5 },
  breakdownLabel:   { fontSize: 13, width: 58, marginLeft: sp.sm },
  breakdownValue:   { fontSize: 12, fontWeight: '600', minWidth: 70, textAlign: 'right' },
  themeIcon:        { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  themeBtn:         { paddingHorizontal: sp.md, paddingVertical: sp.sm, borderRadius: radius.full, borderWidth: 1 },
  resetBtn:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: sp.sm, paddingVertical: sp.lg, marginBottom: 40 },
  resetBtnText:     { fontSize: 14, fontWeight: '500' },
});

const m = StyleSheet.create({
  header:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: sp.xxl },
  title:      { fontSize: 20, fontWeight: '700' },
  avatarRow:  { flexDirection: 'row', alignItems: 'center', gap: sp.lg, marginBottom: sp.xl, padding: sp.lg, borderRadius: radius.lg },
  avatar:     { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 20, fontWeight: '700', color: '#fff' },
  avatarHint: { fontSize: 12, flex: 1 },
  label:      { fontSize: 13, fontWeight: '600', marginBottom: sp.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  input:      { borderRadius: radius.md, borderWidth: 1, paddingHorizontal: sp.lg, paddingVertical: sp.md, fontSize: 15, marginBottom: sp.xl },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: sp.sm, marginBottom: sp.xl },
  examOption: { width: '47%', padding: sp.md, borderRadius: radius.lg, borderWidth: 1.5, alignItems: 'center', gap: sp.xs },
  examLabel:  { fontSize: 14, fontWeight: '500' },
  examDesc:   { fontSize: 11 },
  yearBtn:    { flex: 1, paddingVertical: sp.md, borderRadius: radius.md, borderWidth: 1.5, alignItems: 'center' },
  yearText:   { fontSize: 15, fontWeight: '500' },
});