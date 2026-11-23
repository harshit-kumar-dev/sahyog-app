import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

// SectionHeader props: Section title and optional action link (e.g. "See All", "Browse")
interface SectionHeaderProps {
  title: string;
  actionText?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

// Prominently highlighted section title bar with accent indicator
export default function SectionHeader({ title, actionText, onAction, style }: SectionHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      {/* Title wrapper with vertical brand-orange accent bar */}
      <View style={styles.titleWrapper}>
        <View style={styles.accentBar} />
        <Text style={styles.title}>{title}</Text>
      </View>

      {/* Pill action button with forward arrow */}
      {actionText && onAction ? (
        <TouchableOpacity style={styles.actionBtn} onPress={onAction} activeOpacity={0.7}>
          <Text style={styles.action}>{actionText}</Text>
          <Ionicons name="chevron-forward" size={13} color={colors.primaryDark} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 24,
  },
  titleWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
  },
  accentBar: {
    width: 4,
    height: 20,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 3,
  },
  action: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
});
