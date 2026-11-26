import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import InputField from '@/components/InputField';
import PrimaryButton from '@/components/PrimaryButton';
import { createRequest } from '@/utils/api';

// RequestModalScreen: Modal allowing a student to send a 1-on-1 skill exchange, mentorship, or co-study request
export default function RequestModalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { receiverId, receiverName, skillId, skillName, intent } = params;

  // Determine request intent: CO_STUDY (study buddies), TEACH (mentor offering to teach), or LEARN (mentee requesting to learn)
  const isCoStudy = intent === 'CO_STUDY';
  const isTeachingOffer = intent === 'TEACH';

  const defaultMessage = isCoStudy
    ? `Hey ${receiverName || 'there'}! I noticed you are preparing ${skillName || 'this skill'}. I would love to connect and study together so we can prepare and practice as study partners!`
    : isTeachingOffer
    ? `Hi ${receiverName || 'there'}! I saw you are looking to learn ${skillName || 'this skill'}. I have solid experience in this and would be happy to mentor and guide you.`
    : `Hi ${receiverName || 'there'}! I saw your profile on Sahyog and would love to learn ${skillName || 'this skill'} with you.`;

  // Pre-filled request message and preferred exchange time
  const [message, setMessage] = useState(defaultMessage);
  const [preferredTime, setPreferredTime] = useState('Tomorrow after 4:00 PM (Flexible)');
  const [shareSocials, setShareSocials] = useState(true);
  const [loading, setLoading] = useState(false);

  // Sends request to backend database
  const handleSend = async () => {
    if (!receiverId || !skillId) {
      Alert.alert('Error', 'Missing mentor or skill information.');
      return;
    }
    setLoading(true);
    try {
      const res = await createRequest({
        receiverId,
        skillId,
        message,
        preferredTime,
        shareSocials,
        intent: intent || 'LEARN',
      });

      if (res.data?.success) {
        Alert.alert(
          'Request Sent Successfully',
          isCoStudy
            ? `Your study partner request for ${skillName} was sent to ${receiverName}. You'll be notified when they accept!`
            : isTeachingOffer
            ? `Your mentorship offer for ${skillName} was sent to ${receiverName}. You'll be notified when they accept!`
            : `Your learning request for ${skillName} was sent to ${receiverName}. You'll be notified when they accept.`,
          [{ text: 'Great', onPress: () => router.back() }]
        );
      }
    } catch (e: any) {
      Alert.alert(
        'Cannot Send Request',
        e.response?.data?.message || 'Something went wrong while sending the request.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Target Peer / Mentor Card */}
          <View style={styles.mentorBox}>
            <View style={[styles.iconCircle, isCoStudy && { backgroundColor: '#EEF2FF' }]}>
              <Ionicons
                name={isCoStudy ? 'people' : isTeachingOffer ? 'gift' : 'school'}
                size={24}
                color={isCoStudy ? colors.primaryDark : colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <Text style={styles.mentorName}>{receiverName || 'Campus Peer'}</Text>
                <View
                  style={[
                    styles.intentBadge,
                    isCoStudy ? styles.coStudyBadge : isTeachingOffer ? styles.teachBadge : styles.learnBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.intentBadgeText,
                      isCoStudy ? styles.coStudyBadgeText : isTeachingOffer ? styles.teachBadgeText : styles.learnBadgeText,
                    ]}
                  >
                    {isCoStudy ? 'Study Partner' : isTeachingOffer ? 'Mentorship Offer' : 'Learning Request'}
                  </Text>
                </View>
              </View>
              <Text style={styles.skillTopic}>Skill: {skillName || 'Peer Learning'}</Text>
            </View>
          </View>

          {/* Time Bank Notice */}
          <View style={styles.creditNotice}>
            <Ionicons name="sparkles" size={16} color={colors.primaryDark} />
            <Text style={styles.creditNoticeText}>
              {isCoStudy
                ? `Collaborative study partners learn together and earn mutual completion credits upon session sign-off.`
                : isTeachingOffer
                ? `You are offering your guidance to ${receiverName}. 1 credit will be credited to you once completed.`
                : `1 credit will be transferred to ${receiverName} upon successful completion of the session.`}
            </Text>
          </View>

          {/* Form Fields */}
          <InputField
            label={isCoStudy ? 'Note to Study Partner' : isTeachingOffer ? 'Mentorship Note' : 'Message to Mentor'}
            placeholder={
              isCoStudy
                ? 'Suggest topics or chapters you want to solve together...'
                : isTeachingOffer
                ? 'Tell your peer how you plan to guide them...'
                : 'Tell the mentor what topic you want to cover...'
            }
            multiline
            numberOfLines={4}
            value={message}
            onChangeText={setMessage}
          />

          <InputField
            label="Preferred Time & Venue"
            placeholder="e.g. Wednesday 4:30 PM at Central Library"
            value={preferredTime}
            onChangeText={setPreferredTime}
          />

          {/* Social Profiles Sharing Consent Tick Box */}
          <TouchableOpacity
            style={styles.consentCard}
            onPress={() => setShareSocials(!shareSocials)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={shareSocials ? 'checkbox' : 'square-outline'}
              size={22}
              color={shareSocials ? colors.primary : colors.textMuted}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.consentTitle}>Share my social & portfolio links with {receiverName || 'peer'}</Text>
              <Text style={styles.consentSub}>
                Allows {receiverName || 'peer'} to review your LinkedIn, GitHub, LeetCode, and custom links to connect seamlessly.
              </Text>
            </View>
          </TouchableOpacity>

          <PrimaryButton
            title={
              isCoStudy
                ? 'Send Study Partner Request'
                : isTeachingOffer
                ? 'Send Mentorship Offer'
                : 'Send Learning Request'
            }
            onPress={handleSend}
            loading={loading}
            style={{ marginTop: 12 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
  },
  mentorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mentorName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  intentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  coStudyBadge: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  coStudyBadgeText: {
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '700',
  },
  teachBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  teachBadgeText: {
    color: '#92400E',
    fontSize: 11,
    fontWeight: '700',
  },
  learnBadge: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  learnBadgeText: {
    color: '#166534',
    fontSize: 11,
    fontWeight: '700',
  },
  intentBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  skillTopic: {
    fontSize: 13,
    color: colors.primaryDark,
    fontWeight: '600',
    marginTop: 2,
  },
  creditNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  creditNoticeText: {
    flex: 1,
    fontSize: 12,
    color: colors.primaryDark,
    lineHeight: 16,
    fontWeight: '500',
  },
  consentCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
    marginBottom: 10,
    gap: 10,
  },
  consentTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  consentSub: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
    marginTop: 2,
  },
});
