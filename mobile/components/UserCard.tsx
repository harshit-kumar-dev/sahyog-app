import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import ProfileAvatar from './ProfileAvatar';
import SkillChip from './SkillChip';

// UserCard props: mentor details, skill offered, and request handler
interface UserCardProps {
  user: any;
  skill?: any;
  type?: 'TEACH' | 'LEARN' | 'CO_STUDY' | string;
  proficiency?: string;
  pricingType?: 'FREE' | 'PAID' | string;
  fee?: number;
  isRequested?: boolean;
  requestStatus?: string;
  onRequest?: () => void;
  onStudyTogether?: () => void;
  onPress?: () => void;
  style?: ViewStyle;
}

// UserCard: Profile card for student mentors and peers with uniform two-row layout
export default function UserCard({
  user,
  skill,
  type = 'TEACH',
  proficiency,
  pricingType = 'FREE',
  fee = 0,
  isRequested = false,
  requestStatus,
  onRequest,
  onStudyTogether,
  onPress,
  style,
}: UserCardProps) {
  if (!user) return null;

  return (
    <TouchableOpacity
      style={[styles.card, style]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={!onPress}
    >
      {/* Top Header: Avatar, Name, College */}
      <View style={styles.header}>
        <ProfileAvatar name={user.name} imageUrl={user.profileImage} gender={user.gender} size={48} />
        <View style={styles.userInfo}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.college} numberOfLines={1}>
            {user.college || 'Swaminarayan University, Gandhinagar'}
          </Text>
          {user.campus ? (
            <Text style={styles.campus} numberOfLines={1}>
              {user.campus}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Bio summary */}
      {user.bio ? (
        <Text style={styles.bio} numberOfLines={2}>
          {user.bio}
        </Text>
      ) : null}

      {/* Row 1: Skill offered by this mentor & Pricing indicator */}
      <View style={styles.skillSection}>
        {skill ? (
          <View style={styles.skillRow}>
            <Text style={styles.skillLabel}>
              {type === 'TEACH' ? 'Teaches:' : type === 'CO_STUDY' ? 'Study Goal:' : 'Wants to Learn:'}
            </Text>
            <SkillChip name={skill.name || skill} proficiency={proficiency} type={type} />
          </View>
        ) : null}

        {type === 'TEACH' ? (
          <View
            style={[
              styles.priceBadge,
              pricingType === 'PAID' ? styles.paidBadge : styles.freeBadge,
            ]}
          >
            <Ionicons
              name={pricingType === 'PAID' ? 'cash-outline' : 'sparkles'}
              size={12}
              color={pricingType === 'PAID' ? '#15803D' : colors.primaryDark}
            />
            <Text
              style={[
                styles.priceText,
                pricingType === 'PAID' ? styles.paidText : styles.freeText,
              ]}
            >
              {pricingType === 'PAID' ? `₹${fee || 150}/session` : 'Free • 1 Credit'}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Row 2: Consistent action buttons below skill chip */}
      {isRequested || onRequest || onStudyTogether ? (
        <View style={styles.actionSection}>
          {isRequested ? (
            <View style={styles.requestedBadge}>
              <Ionicons
                name={requestStatus === 'Accepted' ? 'checkmark-done-circle' : 'time-outline'}
                size={16}
                color="#15803D"
              />
              <Text style={styles.requestedText}>
                {requestStatus === 'Accepted'
                  ? 'Connected'
                  : type === 'LEARN'
                  ? 'Mentorship Offered'
                  : 'Requested'}
              </Text>
            </View>
          ) : type === 'LEARN' && onStudyTogether ? (
            <View style={styles.dualActionRow}>
              {onRequest ? (
                <TouchableOpacity
                  style={[styles.dualBtn, styles.mentorBtn]}
                  onPress={onRequest}
                  activeOpacity={0.8}
                >
                  <Ionicons name="school-outline" size={15} color="#FFFFFF" />
                  <Text style={styles.dualBtnTextLight}>Offer Mentorship</Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={[styles.dualBtn, styles.studyTogetherBtn]}
                onPress={onStudyTogether}
                activeOpacity={0.8}
              >
                <Ionicons name="people-outline" size={15} color={colors.primaryDark} />
                <Text style={styles.dualBtnTextDark}>Study Together</Text>
              </TouchableOpacity>
            </View>
          ) : onRequest ? (
            <TouchableOpacity style={styles.requestButton} onPress={onRequest} activeOpacity={0.8}>
              <Ionicons
                name={
                  type === 'TEACH'
                    ? 'chatbubble-ellipses-outline'
                    : type === 'CO_STUDY'
                    ? 'people-outline'
                    : 'school-outline'
                }
                size={15}
                color="#FFFFFF"
                style={{ marginRight: 6 }}
              />
              <Text style={styles.requestText}>
                {type === 'TEACH'
                  ? 'Request to Learn'
                  : type === 'CO_STUDY'
                  ? "Let's Study Together"
                  : 'Offer Mentorship'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  userInfo: {
    marginLeft: 12,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  college: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 1,
  },
  campus: {
    fontSize: 11,
    color: colors.textMuted,
  },
  bio: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginVertical: 8,
  },
  skillSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 6,
  },
  skillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    flexShrink: 1,
  },
  skillLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  paidBadge: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  freeBadge: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryTint,
  },
  priceText: {
    fontSize: 11,
    fontWeight: '700',
  },
  paidText: {
    color: '#15803D',
  },
  freeText: {
    color: colors.primaryDark,
  },
  actionSection: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  dualActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  dualBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    gap: 6,
    minHeight: 40,
  },
  mentorBtn: {
    backgroundColor: colors.primary,
  },
  studyTogetherBtn: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryTint,
  },
  dualBtnTextLight: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  dualBtnTextDark: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
  requestedBadge: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
    minHeight: 38,
  },
  requestedText: {
    color: '#15803D',
    fontSize: 13,
    fontWeight: '700',
  },
  requestButton: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    minHeight: 38,
  },
  requestText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
