import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

// WorkshopCard props: workshop data, join/leave callbacks and card click handler
interface WorkshopCardProps {
  workshop: any;
  onJoin?: () => void;
  onLeave?: () => void;
  isJoined?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

// WorkshopCard: Campus group workshop card showing category, title, venue, and capacity
export default function WorkshopCard({
  workshop,
  onJoin,
  onLeave,
  isJoined = false,
  onPress,
  style,
}: WorkshopCardProps) {
  if (!workshop) return null;

  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.8}>
      {/* Category badge and scheduled time */}
      <View style={styles.topRow}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{workshop.category}</Text>
        </View>
        <Text style={styles.time}>{workshop.timeString || '4:00 PM'}</Text>
      </View>

      {/* Workshop Title & Description */}
      <Text style={styles.title}>{workshop.title}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {workshop.description}
      </Text>

      {/* Venue & enrolled student count */}
      <View style={styles.detailsRow}>
        <View style={styles.metaItem}>
          <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {workshop.location}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.metaText}>
            {workshop.participants ? workshop.participants.length : 0}/{workshop.maxParticipants || 30}
          </Text>
        </View>
      </View>

      {/* Bottom row: host name and join/leave button */}
      <View style={styles.footer}>
        <Text style={styles.organizer} numberOfLines={1}>
          Host: {workshop.organizerId ? workshop.organizerId.name : 'Campus Mentor'}
        </Text>
        <View style={styles.actionRow}>
          {onPress ? <Text style={styles.viewDetailsText}>Details ›</Text> : null}
          {onJoin || onLeave ? (
            <TouchableOpacity
              style={[styles.actionButton, isJoined && styles.joinedButton]}
              onPress={() => (isJoined ? onLeave?.() : onJoin?.())}
              activeOpacity={0.8}
            >
              <Text style={[styles.actionText, isJoined && styles.joinedText]}>
                {isJoined ? 'Joined ✓' : 'Join'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  time: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  metaText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
    marginTop: 4,
  },
  organizer: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    flex: 1,
    marginRight: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  viewDetailsText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  actionButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  joinedButton: {
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: colors.success,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  joinedText: {
    color: colors.success,
  },
});
