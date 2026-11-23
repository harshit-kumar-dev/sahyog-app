import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import StatusBadge from './StatusBadge';
import ProfileAvatar from './ProfileAvatar';

// SessionCard props: scheduled peer-learning session details and completion handler
interface SessionCardProps {
  session: any;
  currentUserId?: string;
  onConfirmCompletion?: () => void;
  onPress?: () => void;
  style?: ViewStyle;
}

// SessionCard: Displays a 1-on-1 scheduled peer learning exchange between mentor and learner
export default function SessionCard({
  session,
  currentUserId,
  onConfirmCompletion,
  onPress,
  style,
}: SessionCardProps) {
  if (!session) return null;

  // Determine whether current user is mentor (teaching) or learner (learning)
  const isTeacher =
    session.teacherId &&
    (session.teacherId._id === currentUserId || session.teacherId === currentUserId);
  const otherPerson = isTeacher ? session.learnerId : session.teacherId;
  const roleLabel = isTeacher ? 'Teaching to' : 'Learning from';
  const skillName = session.skillId ? session.skillId.name : 'Peer Learning';

  // Format scheduled timestamp into readable date
  const scheduledDate = session.scheduledAt
    ? new Date(session.scheduledAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Date TBA';

  return (
    <TouchableOpacity
      style={[styles.card, style]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={!onPress}
    >
      {/* Top row: role indicator and status pill */}
      <View style={styles.topRow}>
        <View style={styles.roleTag}>
          <Text style={styles.roleText}>{roleLabel}</Text>
        </View>
        <StatusBadge status={session.status} />
      </View>

      {/* Skill topic being exchanged */}
      <Text style={styles.skillTitle}>{skillName}</Text>

      {/* Other student details */}
      {otherPerson ? (
        <View style={styles.personRow}>
          <ProfileAvatar name={otherPerson.name} imageUrl={otherPerson.profileImage} gender={otherPerson.gender} size={36} />
          <View style={styles.personInfo}>
            <Text style={styles.personName}>{otherPerson.name}</Text>
            <Text style={styles.collegeText} numberOfLines={1}>
              {otherPerson.college || 'Swaminarayan University, Gandhinagar'}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Date and campus location info */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.infoText}>{scheduledDate}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.infoText} numberOfLines={1}>
            {session.location || 'Campus Pod'}
          </Text>
        </View>
      </View>

      {/* Confirm completion button to transfer 1 credit */}
      {session.status === 'Scheduled' && onConfirmCompletion ? (
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={onConfirmCompletion}
          activeOpacity={0.8}
        >
          <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
          <Text style={styles.confirmText}>Confirm Completion (+1 Credit)</Text>
        </TouchableOpacity>
      ) : null}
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
  roleTag: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  skillTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  personInfo: {
    marginLeft: 10,
    flex: 1,
  },
  personName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  collegeText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 4,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  infoText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  confirmButton: {
    marginTop: 12,
    backgroundColor: colors.success,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
