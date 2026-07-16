import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sp, radius } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';

export default function AuthScreen() {
  const { colors } = useTheme();

  const [mode, setMode]               = useState('login');
  // mode = 'login' | 'signup' | 'forgot'

  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [successMsg, setSuccessMsg]   = useState('');

  // ── Email + Password Login ──────────────────────────────────
  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter your email and password');
      return;
    }
    setLoading(true);
    setError('');

    const { error: err } = await supabase.auth.signInWithPassword({
      email:    email.trim().toLowerCase(),
      password,
    });

    if (err) setError(err.message);
    setLoading(false);
  };

  // ── Email + Password Signup ─────────────────────────────────
  const handleSignup = async () => {
    if (!email.trim() || !password) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    const { error: err } = await supabase.auth.signUp({
      email:    email.trim().toLowerCase(),
      password,
    });

    if (err) {
      setError(err.message);
    } else {
      setSuccessMsg('Account created! Check your email to verify, then log in.');
      setMode('login');
    }
    setLoading(false);
  };

  // ── Forgot Password ─────────────────────────────────────────
  const handleForgot = async () => {
    if (!email.trim()) {
      setError('Enter your email first');
      return;
    }
    setLoading(true);
    setError('');

    const { error: err } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase()
    );

    if (err) {
      setError(err.message);
    } else {
      setSuccessMsg('Password reset email sent. Check your inbox.');
      setMode('login');
    }
    setLoading(false);
  };

  // ── Google Sign In ──────────────────────────────────────────
  const handleGoogle = async () => {
    setLoading(true);
    setError('');

    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'examiq://auth/callback',
      },
    });

    if (err) setError(err.message);
    setLoading(false);
  };

  const handleSubmit = () => {
    if (mode === 'login')  handleLogin();
    if (mode === 'signup') handleSignup();
    if (mode === 'forgot') handleForgot();
  };

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* Logo */}
          <View style={s.logoWrap}>
            <View style={[s.logoCircle, { backgroundColor: colors.accent }]}>
              <Text style={s.logoText}>IQ</Text>
            </View>
            <Text style={[s.logoName, { color: colors.textPrimary }]}>ExamIQ</Text>
            <Text style={[s.logoTagline, { color: colors.textSecondary }]}>
              Know exactly where you stand
            </Text>
          </View>

          {/* Card */}
          <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>

            {/* Tab switcher — Login / Sign up */}
            {mode !== 'forgot' && (
              <View style={[s.tabRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                {['login', 'signup'].map(m => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => { setMode(m); setError(''); setSuccessMsg(''); }}
                    style={[s.tabBtn, mode === m && { backgroundColor: colors.surface, ...shadowStyle }]}
                    activeOpacity={0.8}
                  >
                    <Text style={[s.tabText, { color: mode === m ? colors.textPrimary : colors.textMuted }, mode === m && { fontWeight: '600' }]}>
                      {m === 'login' ? 'Log in' : 'Sign up'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Forgot password header */}
            {mode === 'forgot' && (
              <View style={{ marginBottom: sp.xl }}>
                <TouchableOpacity
                  onPress={() => { setMode('login'); setError(''); }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: sp.xs, marginBottom: sp.lg }}
                >
                  <Ionicons name="arrow-back" size={18} color={colors.accent} />
                  <Text style={{ fontSize: 13, color: colors.accent }}>Back to login</Text>
                </TouchableOpacity>
                <Text style={[s.forgotTitle, { color: colors.textPrimary }]}>Reset password</Text>
                <Text style={[s.forgotDesc, { color: colors.textSecondary }]}>
                  Enter your email and we'll send you a reset link.
                </Text>
              </View>
            )}

            {/* Error message */}
            {error ? (
              <View style={[s.errorBox, { backgroundColor: colors.dangerBg, borderColor: colors.dangerBorder }]}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
                <Text style={[s.errorText, { color: colors.dangerText }]}>{error}</Text>
              </View>
            ) : null}

            {/* Success message */}
            {successMsg ? (
              <View style={[s.successBox, { backgroundColor: colors.successBg, borderColor: colors.successBorder }]}>
                <Ionicons name="checkmark-circle-outline" size={16} color={colors.success} />
                <Text style={[s.successText, { color: colors.successText }]}>{successMsg}</Text>
              </View>
            ) : null}

            {/* Email field */}
            <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Email</Text>
            <View style={[s.inputWrap, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
              <Ionicons name="mail-outline" size={18} color={colors.textMuted} style={s.inputIcon} />
              <TextInput
                style={[s.input, { color: colors.textPrimary }]}
                value={email}
                onChangeText={setEmail}
                placeholder="your@email.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password field */}
            {mode !== 'forgot' && (
              <>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Password</Text>
                <View style={[s.inputWrap, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                  <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} style={s.inputIcon} />
                  <TextInput
                    style={[s.input, { color: colors.textPrimary }]}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="At least 6 characters"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(p => !p)}
                    style={s.eyeBtn}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Confirm password — signup only */}
            {mode === 'signup' && (
              <>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Confirm password</Text>
                <View style={[s.inputWrap, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                  <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} style={s.inputIcon} />
                  <TextInput
                    style={[s.input, { color: colors.textPrimary }]}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Same as above"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                </View>
              </>
            )}

            {/* Forgot password link — login only */}
            {mode === 'login' && (
              <TouchableOpacity
                onPress={() => { setMode('forgot'); setError(''); }}
                style={s.forgotLink}
              >
                <Text style={[s.forgotLinkText, { color: colors.accent }]}>
                  Forgot password?
                </Text>
              </TouchableOpacity>
            )}

            {/* Submit button */}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              style={[s.submitBtn, { backgroundColor: colors.primary }, loading && { opacity: 0.6 }]}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={colors.bg} />
              ) : (
                <Text style={[s.submitBtnText, { color: colors.bg }]}>
                  {mode === 'login'  ? 'Log in' :
                   mode === 'signup' ? 'Create account' :
                   'Send reset link'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Divider */}
            {mode !== 'forgot' && (
              <>
                <View style={s.dividerRow}>
                  <View style={[s.dividerLine, { backgroundColor: colors.border }]} />
                  <Text style={[s.dividerText, { color: colors.textMuted }]}>or</Text>
                  <View style={[s.dividerLine, { backgroundColor: colors.border }]} />
                </View>

                {/* Google button */}
                <TouchableOpacity
                  onPress={handleGoogle}
                  disabled={loading}
                  style={[s.googleBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  activeOpacity={0.85}
                >
                  <Text style={{ fontSize: 18 }}>🇬</Text>
                  <Text style={[s.googleBtnText, { color: colors.textPrimary }]}>
                    Continue with Google
                  </Text>
                </TouchableOpacity>
              </>
            )}

          </View>

          {/* Footer */}
          <Text style={[s.footer, { color: colors.textMuted }]}>
            By continuing you agree to our Terms of Service and Privacy Policy.
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const shadowStyle = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.06,
  shadowRadius: 3,
  elevation: 2,
};

const s = StyleSheet.create({
  safe:          { flex: 1 },
  scroll:        { flexGrow: 1, padding: sp.xl, justifyContent: 'center' },

  logoWrap:      { alignItems: 'center', marginBottom: sp.xxl },
  logoCircle:    { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: sp.md },
  logoText:      { fontSize: 24, fontWeight: '800', color: '#fff' },
  logoName:      { fontSize: 28, fontWeight: '700', marginBottom: 4 },
  logoTagline:   { fontSize: 14 },

  card:          { borderRadius: radius.xl, padding: sp.xl, borderWidth: 0.5, marginBottom: sp.lg },

  tabRow:        { flexDirection: 'row', borderRadius: radius.lg, padding: 3, marginBottom: sp.xl, borderWidth: 0.5 },
  tabBtn:        { flex: 1, paddingVertical: sp.sm + 2, borderRadius: radius.md, alignItems: 'center' },
  tabText:       { fontSize: 14 },

  forgotTitle:   { fontSize: 20, fontWeight: '700', marginBottom: sp.sm },
  forgotDesc:    { fontSize: 14, lineHeight: 22 },

  errorBox:      { flexDirection: 'row', alignItems: 'center', gap: sp.sm, padding: sp.md, borderRadius: radius.md, borderWidth: 1, marginBottom: sp.lg },
  errorText:     { fontSize: 13, flex: 1, lineHeight: 20 },
  successBox:    { flexDirection: 'row', alignItems: 'center', gap: sp.sm, padding: sp.md, borderRadius: radius.md, borderWidth: 1, marginBottom: sp.lg },
  successText:   { fontSize: 13, flex: 1, lineHeight: 20 },

  fieldLabel:    { fontSize: 13, fontWeight: '600', marginBottom: sp.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputWrap:     { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, borderWidth: 1, marginBottom: sp.lg, paddingHorizontal: sp.md },
  inputIcon:     { marginRight: sp.sm },
  input:         { flex: 1, fontSize: 15, paddingVertical: sp.md },
  eyeBtn:        { padding: sp.sm },

  forgotLink:    { alignSelf: 'flex-end', marginTop: -sp.sm, marginBottom: sp.lg },
  forgotLinkText:{ fontSize: 13 },

  submitBtn:     { borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', marginBottom: sp.lg },
  submitBtnText: { fontSize: 15, fontWeight: '700' },

  dividerRow:    { flexDirection: 'row', alignItems: 'center', gap: sp.md, marginBottom: sp.lg },
  dividerLine:   { flex: 1, height: 0.5 },
  dividerText:   { fontSize: 13 },

  googleBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: sp.md, borderRadius: radius.lg, paddingVertical: 13, borderWidth: 1 },
  googleBtnText: { fontSize: 15, fontWeight: '500' },

  footer:        { fontSize: 12, textAlign: 'center', lineHeight: 18 },
});