import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { sp, radius } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';

// ── TAG ───────────────────────────────────────────────────────────
export function Tag({ label, bg, color, style }) {
  return (
    <View style={[{
      backgroundColor: bg,
      borderRadius: radius.full,
      paddingHorizontal: sp.sm,
      paddingVertical: 2,
      alignSelf: 'flex-start',
    }, style]}>
      <Text style={{ fontSize: 11, fontWeight: '600', color }}>
        {label}
      </Text>
    </View>
  );
}

// ── PROGRESS BAR ──────────────────────────────────────────────────
export function ProgressBar({ value, max, color, height = 6, style }) {
  const { colors } = useTheme();
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <View style={[{
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.full,
      height,
      overflow: 'hidden',
      borderWidth: 0.5,
      borderColor: colors.border,
    }, style]}>
      <View style={{
        width: `${pct}%`,
        height: '100%',
        backgroundColor: color,
        borderRadius: radius.full,
      }} />
    </View>
  );
}

// ── CARD ──────────────────────────────────────────────────────────
export function Card({ children, style, onPress }) {
  const { colors } = useTheme();
  const cardStyle = {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: sp.lg,
    borderWidth: 0.5,
    borderColor: colors.border,
    marginBottom: sp.md,
  };
  if (onPress) {
    return (
      <TouchableOpacity
        style={[cardStyle, style]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return (
    <View style={[cardStyle, style]}>
      {children}
    </View>
  );
}

// ── SECTION LABEL ─────────────────────────────────────────────────
export function SectionLabel({ children, style }) {
  const { colors } = useTheme();
  return (
    <Text style={[{
      fontSize: 11,
      fontWeight: '600',
      color: colors.textMuted,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      marginBottom: sp.sm,
    }, style]}>
      {children}
    </Text>
  );
}

// ── DIVIDER ───────────────────────────────────────────────────────
export function Divider({ style }) {
  const { colors } = useTheme();
  return (
    <View style={[{
      height: 0.5,
      backgroundColor: colors.border,
    }, style]} />
  );
}

// ── PRIMARY BUTTON ────────────────────────────────────────────────
export function PrimaryButton({ label, onPress, style, disabled }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[{
        backgroundColor: colors.primary,
        borderRadius: radius.lg,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : 1,
      }, style]}
      activeOpacity={0.85}
    >
      <Text style={{ fontSize: 15, fontWeight: '600', color: colors.bg }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ── SECONDARY BUTTON ──────────────────────────────────────────────
export function SecondaryButton({ label, onPress, style }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[{
        backgroundColor: 'transparent',
        borderRadius: radius.lg,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.border,
      }, style]}
      activeOpacity={0.8}
    >
      <Text style={{ fontSize: 15, fontWeight: '500', color: colors.textPrimary }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ── PILL BUTTON ───────────────────────────────────────────────────
export function PillButton({ label, active, onPress, style }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[{
        paddingHorizontal: sp.lg,
        paddingVertical: sp.sm - 2,
        borderRadius: radius.full,
        borderWidth: 1,
        marginRight: sp.sm,
        backgroundColor: active ? colors.primary : 'transparent',
        borderColor: active ? colors.primary : colors.border,
      }, style]}
      activeOpacity={0.75}
    >
      <Text style={{
        fontSize: 13,
        fontWeight: active ? '600' : '400',
        color: active ? colors.bg : colors.textSecondary,
      }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ── GAUGE ROW ─────────────────────────────────────────────────────
export function GaugeRow({ label, value, max = 100, color }) {
  const { colors } = useTheme();
  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: sp.sm,
      borderBottomWidth: 0.5,
      borderBottomColor: colors.border,
    }}>
      <Text style={{
        fontSize: 13,
        color: colors.textSecondary,
        width: 140,
      }}>
        {label}
      </Text>
      <View style={{ flex: 1, marginHorizontal: sp.md }}>
        <ProgressBar value={value} max={max} color={color} height={4} />
      </View>
      <Text style={{
        fontSize: 13,
        fontWeight: '500',
        color: colors.textPrimary,
        minWidth: 30,
        textAlign: 'right',
      }}>
        {value}
      </Text>
    </View>
  );
}

// ── STAT BOX ──────────────────────────────────────────────────────
export function StatBox({ label, value, valueColor, sub, style }) {
  const { colors } = useTheme();
  return (
    <View style={[{
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.md,
      padding: sp.md,
      flex: 1,
    }, style]}>
      <Text style={{
        fontSize: 11,
        color: colors.textMuted,
        marginBottom: 4,
      }}>
        {label}
      </Text>
      <Text style={{
        fontSize: 22,
        fontWeight: '600',
        color: valueColor || colors.textPrimary,
      }}>
        {value}
      </Text>
      {sub && (
        <Text style={{
          fontSize: 11,
          color: colors.textSecondary,
          marginTop: 2,
        }}>
          {sub}
        </Text>
      )}
    </View>
  );
}