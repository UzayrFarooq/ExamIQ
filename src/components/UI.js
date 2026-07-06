import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { colors, sp, radius } from '../utils/theme';

// ─────────────────────────────────────────────────────────────────────
// TAG
// Small colored label — used for subject, topic, difficulty badges
// Usage: <Tag label="Physics" bg="#e6f1fb" color="#185fa5" />
// ─────────────────────────────────────────────────────────────────────
export function Tag({ label, bg, color, style }) {
  return (
    <View style={[
      {
        backgroundColor: bg,
        borderRadius: radius.full,
        paddingHorizontal: sp.sm,
        paddingVertical: 2,
        alignSelf: 'flex-start',
      },
      style,
    ]}>
      <Text style={{ fontSize: 11, fontWeight: '600', color }}>
        {label}
      </Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────
// PROGRESS BAR
// Horizontal fill bar — used for subject accuracy, ERCS breakdown
// Usage: <ProgressBar value={72} max={100} color="#1baf7a" height={6} />
// ─────────────────────────────────────────────────────────────────────
export function ProgressBar({ value, max, color, height = 6, style }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <View style={[
      {
        backgroundColor: colors.surfaceAlt,
        borderRadius: radius.full,
        height,
        overflow: 'hidden',
        borderWidth: 0.5,
        borderColor: colors.border,
      },
      style,
    ]}>
      <View style={{
        width: `${pct}%`,
        height: '100%',
        backgroundColor: color,
        borderRadius: radius.full,
      }} />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────
// CARD
// White rounded container with border
// Usage: <Card> ... </Card>
// Usage with press: <Card onPress={() => navigate('...')}> ... </Card>
// ─────────────────────────────────────────────────────────────────────
export function Card({ children, style, onPress }) {
  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.card, style]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────
// SECTION LABEL
// Small uppercase label above a section
// Usage: <SectionLabel>Subject Breakdown</SectionLabel>
// ─────────────────────────────────────────────────────────────────────
export function SectionLabel({ children, style }) {
  return (
    <Text style={[styles.sectionLabel, style]}>
      {children}
    </Text>
  );
}

// ─────────────────────────────────────────────────────────────────────
// DIVIDER
// Thin horizontal line
// Usage: <Divider />
// ─────────────────────────────────────────────────────────────────────
export function Divider({ style }) {
  return (
    <View style={[
      { height: 0.5, backgroundColor: colors.border },
      style,
    ]} />
  );
}

// ─────────────────────────────────────────────────────────────────────
// PRIMARY BUTTON
// Big black full-width button
// Usage: <PrimaryButton label="Start Test" onPress={handleStart} />
// ─────────────────────────────────────────────────────────────────────
export function PrimaryButton({ label, onPress, style, disabled }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.primaryBtn, disabled && { opacity: 0.4 }, style]}
      activeOpacity={0.85}
    >
      <Text style={styles.primaryBtnText}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────────────────
// SECONDARY BUTTON
// Outlined full-width button
// Usage: <SecondaryButton label="Go Home" onPress={handleHome} />
// ─────────────────────────────────────────────────────────────────────
export function SecondaryButton({ label, onPress, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.secondaryBtn, style]}
      activeOpacity={0.8}
    >
      <Text style={styles.secondaryBtnText}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────────────────
// PILL BUTTON
// Small rounded toggle button — used for exam/subject selectors
// Usage: <PillButton label="NEET" active={true} onPress={() => {}} />
// ─────────────────────────────────────────────────────────────────────
export function PillButton({ label, active, onPress, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.pill,
        active
          ? { backgroundColor: colors.primary, borderColor: colors.primary }
          : { backgroundColor: 'transparent', borderColor: colors.border },
        style,
      ]}
      activeOpacity={0.75}
    >
      <Text style={{
        fontSize: 13,
        fontWeight: active ? '600' : '400',
        color: active ? '#fff' : colors.textSecondary,
      }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────────────────
// GAUGE ROW
// Label + progress bar + value in one row
// Used in analytics and results screens
// Usage: <GaugeRow label="Knowledge" value={78} color="#2a78d6" />
// ─────────────────────────────────────────────────────────────────────
export function GaugeRow({ label, value, max = 100, color }) {
  return (
    <View style={styles.gaugeRow}>
      <Text style={styles.gaugeLabel}>{label}</Text>
      <View style={{ flex: 1, marginHorizontal: sp.md }}>
        <ProgressBar value={value} max={max} color={color} height={4} />
      </View>
      <Text style={styles.gaugeValue}>{value}</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────
// STAT BOX
// Small box showing a single number with label
// Used in the results screen top summary
// Usage: <StatBox label="Correct" value={18} valueColor="#1baf7a" />
// ─────────────────────────────────────────────────────────────────────
export function StatBox({ label, value, valueColor, sub, style }) {
  return (
    <View style={[styles.statBox, style]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color: valueColor || colors.textPrimary }]}>
        {value}
      </Text>
      {sub && (
        <Text style={styles.statSub}>{sub}</Text>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: sp.lg,
    borderWidth: 0.5,
    borderColor: colors.border,
    marginBottom: sp.md,
  },

  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: sp.sm,
  },

  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },

  secondaryBtn: {
    backgroundColor: 'transparent',
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
  },

  pill: {
    paddingHorizontal: sp.lg,
    paddingVertical: sp.sm - 2,
    borderRadius: radius.full,
    borderWidth: 1,
    marginRight: sp.sm,
  },

  gaugeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: sp.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  gaugeLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    width: 140,
  },
  gaugeValue: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
    minWidth: 30,
    textAlign: 'right',
  },

  statBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: sp.md,
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '600',
  },
  statSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
});