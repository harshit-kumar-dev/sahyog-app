import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '@/constants/theme';

// StatusBadge props: status string (Pending, Accepted, Scheduled, Completed, Rejected)
interface StatusBadgeProps {
  status?: string;
  style?: ViewStyle;
}

// Color-coded status badge showing current session or request status
export default function StatusBadge({ status = 'Pending', style }: StatusBadgeProps) {
  // Select badge color based on status value
  const getColors = () => {
    switch (status.toLowerCase()) {
      case 'accepted':
      case 'completed':
        return { bg: colors.successLight, text: colors.success };
      case 'scheduled':
        return { bg: colors.primaryLight, text: colors.primaryDark };
      case 'pending':
        return { bg: colors.warningLight, text: colors.warning };
      case 'rejected':
      case 'cancelled':
        return { bg: colors.errorLight, text: colors.error };
      default:
        return { bg: '#F3F4F6', text: colors.textSecondary };
    }
  };

  const { bg, text } = getColors();

  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      <Text style={[styles.text, { color: text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
