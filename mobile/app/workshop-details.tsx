import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import ProfileAvatar from '@/components/ProfileAvatar';
import { getWorkshopById, joinWorkshop, leaveWorkshop, completeWorkshop, getMe } from '@/utils/api';

// WorkshopDetailsScreen: Detailed view of a workshop, showing schedule, campus venue, capacity, and student attendees
export default function WorkshopDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // State: workshop info, current student, loading status, action processing state
  const [workshop, setWorkshop] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Load complete workshop data from backend
  const loadWorkshopData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [meRes, workshopRes] = await Promise.all([
        getMe().catch(() => ({ data: null })),
        getWorkshopById(id),
      ]);

      if (meRes.data?.success) {
        setCurrentUser(meRes.data.user);
      }
      if (workshopRes.data?.success) {
        setWorkshop(workshopRes.data.workshop);
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to load workshop details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadWorkshopData();
  }, [loadWorkshopData]);

  // Check if current user is registered or is host
  const isJoined = Boolean(
    workshop?.participants?.some((p: any) => (p._id || p) === (currentUser?._id || ''))
  );

  const isHost = Boolean(
    (workshop?.organizerId?._id || workshop?.organizerId) === currentUser?._id
  );

  // Host confirms workshop completion (awards credits to host)
  const handleHostCompleteWorkshop = async () => {
    if (!workshop?._id) return;
    Alert.alert(
      'Confirm Workshop Completion',
      'Are you sure you want to mark this workshop as completed? You will be awarded 2 karma credits as host.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Completed',
          onPress: async () => {
            setActionLoading(true);
            try {
              const res = await completeWorkshop(workshop._id);
              Alert.alert('Success', res.data?.message || 'Workshop marked as completed!');
              await loadWorkshopData();
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.message || 'Failed to complete workshop.');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  // Handles joining or leaving the workshop
  const handleToggleJoin = async () => {
    if (!workshop?._id) return;
    setActionLoading(true);
    try {
      if (isJoined) {
        await leaveWorkshop(workshop._id);
        Alert.alert('Unenrolled', 'You have left this workshop.');
      } else {
        await joinWorkshop(workshop._id);
        Alert.alert('Success', 'You have secured your seat for this workshop!');
      }
      await loadWorkshopData();
    } catch (err: any) {
      Alert.alert('Action Failed', err.response?.data?.message || 'Could not update registration.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading workshop details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!workshop) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.textMuted} />
          <Text style={styles.notFoundTitle}>Workshop Not Found</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const participantsCount = workshop.participants?.length || 0;
  const maxCapacity = workshop.maxParticipants || 30;
  const isFull = participantsCount >= maxCapacity;
  const progressRatio = Math.min(participantsCount / maxCapacity, 1);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Category & Status Badges */}
        <View style={styles.topBar}>
          <View style={styles.categoryPill}>
            <Ionicons name="pricetag-outline" size={12} color={colors.primaryDark} />
            <Text style={styles.categoryText}>{workshop.category}</Text>
          </View>
          <View style={[styles.statusPill, isFull ? styles.fullPill : styles.openPill]}>
            <Text style={[styles.statusText, isFull ? styles.fullText : styles.openText]}>
              {isFull ? 'Seats Full' : 'Registration Open'}
            </Text>
          </View>
        </View>

        {/* Workshop Title */}
        <Text style={styles.title}>{workshop.title}</Text>

        {/* Schedule & Campus Venue Card */}
        <View style={styles.metaCard}>
          <View style={styles.metaRow}>
            <View style={styles.metaIconBox}>
              <Ionicons name="time-outline" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.metaLabel}>Time & Schedule</Text>
              <Text style={styles.metaValue}>{workshop.timeString || '4:00 PM - 5:30 PM'}</Text>
            </View>
          </View>

          <View style={styles.metaDivider} />

          <View style={styles.metaRow}>
            <View style={styles.metaIconBox}>
              <Ionicons name="location-outline" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.metaLabel}>Campus Venue</Text>
              <Text style={styles.metaValue}>{workshop.location || 'Swaminarayan University, Gandhinagar'}</Text>
            </View>
          </View>
        </View>

        {/* Seat Availability Progress Bar */}
        <View style={styles.capacityCard}>
          <View style={styles.capacityHeader}>
            <Text style={styles.capacityTitle}>Seat Availability</Text>
            <Text style={styles.capacityCount}>{participantsCount} / {maxCapacity} Enrolled</Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressRatio * 100}%` },
                isFull && { backgroundColor: '#EF4444' },
              ]}
            />
          </View>
          <Text style={styles.capacityFootnote}>
            {isFull
              ? 'This workshop has reached maximum student capacity.'
              : `${maxCapacity - participantsCount} seats left in this batch.`}
          </Text>
        </View>

        {/* About Workshop Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this Workshop</Text>
          <Text style={styles.descriptionText}>
            {workshop.description ||
              'Join fellow students for this interactive peer workshop. Learn key concepts, build hands-on skills, and exchange practical knowledge in an open campus group session.'}
          </Text>
        </View>

        {/* Organized by Campus Mentor Profile */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Organized by Campus Mentor</Text>
          <View style={styles.hostCard}>
            <ProfileAvatar
              name={workshop.organizerId?.name || 'Mentor'}
              imageUrl={workshop.organizerId?.profileImage}
              size={52}
            />
            <View style={styles.hostInfo}>
              <Text style={styles.hostName}>{workshop.organizerId?.name || 'Campus Student'}</Text>
              <Text style={styles.hostCollege} numberOfLines={1}>
                {workshop.organizerId?.college || 'Swaminarayan University, Gandhinagar'}
              </Text>
              {workshop.organizerId?.bio ? (
                <Text style={styles.hostBio} numberOfLines={2}>
                  {workshop.organizerId.bio}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* Peer Attendees List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Attending Peers ({participantsCount})</Text>
          {workshop.participants && workshop.participants.length > 0 ? (
            <View style={styles.participantsList}>
              {workshop.participants.slice(0, 10).map((participant: any, index: number) => {
                const pName = typeof participant === 'object' ? participant.name : `Student #${index + 1}`;
                const pCollege = typeof participant === 'object' ? participant.college : 'Swaminarayan University';
                return (
                  <View key={participant._id || index} style={styles.participantRow}>
                    <ProfileAvatar name={pName || 'Peer'} size={36} />
                    <View style={{ marginLeft: 10, flex: 1 }}>
                      <Text style={styles.participantName}>{pName || 'Student Peer'}</Text>
                      <Text style={styles.participantCollege} numberOfLines={1}>
                        {pCollege || 'Swaminarayan University'}
                      </Text>
                    </View>
                    <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  </View>
                );
              })}
            </View>
          ) : (
            <Text style={styles.emptyParticipantsText}>Be the first student to register for this session!</Text>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar with Action Button */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomInfo}>
          <Text style={styles.costLabel}>Entry Fee</Text>
          <Text style={styles.freeBadge}>FREE (Peer Learning)</Text>
        </View>

        {isHost ? (
          workshop.status === 'Completed' ? (
            <View style={styles.hostBadgeBox}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={[styles.hostBadgeText, { color: colors.success }]}>Workshop Completed ✓</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.mainActionButton, { backgroundColor: colors.success }]}
              onPress={handleHostCompleteWorkshop}
              disabled={actionLoading}
              activeOpacity={0.8}
            >
              {actionLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-done-circle" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.actionBtnText}>Confirm Completion</Text>
                </>
              )}
            </TouchableOpacity>
          )
        ) : workshop.status === 'Completed' ? (
          <View style={[styles.hostBadgeBox, { backgroundColor: '#F3F4F6' }]}>
            <Ionicons name="checkmark-circle" size={16} color={colors.textSecondary} />
            <Text style={[styles.hostBadgeText, { color: colors.textSecondary }]}>Workshop Concluded</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.mainActionButton,
              isJoined && styles.leaveActionButton,
              isFull && !isJoined && styles.disabledButton,
            ]}
            onPress={handleToggleJoin}
            disabled={actionLoading || (isFull && !isJoined)}
            activeOpacity={0.8}
          >
            {actionLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : isJoined ? (
              <>
                <Ionicons name="checkmark-done" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.actionBtnText}>Joined (Leave)</Text>
              </>
            ) : isFull ? (
              <Text style={styles.actionBtnText}>Workshop Full</Text>
            ) : (
              <>
                <Ionicons name="person-add-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.actionBtnText}>Join Workshop</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 12,
  },
  backBtn: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  openPill: {
    backgroundColor: colors.successLight,
  },
  fullPill: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  openText: {
    color: colors.success,
  },
  fullText: {
    color: '#EF4444',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 28,
    marginBottom: 16,
  },
  metaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 2,
  },
  metaDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 12,
  },
  capacityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  capacityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  capacityTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  capacityCount: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  capacityFootnote: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  hostCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hostInfo: {
    marginLeft: 12,
    flex: 1,
  },
  hostName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  hostCollege: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  hostBio: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  participantsList: {
    gap: 10,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  participantName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  participantCollege: {
    fontSize: 11,
    color: colors.textMuted,
  },
  emptyParticipantsText: {
    fontSize: 13,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 4,
  },
  bottomInfo: {
    flex: 1,
  },
  costLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  freeBadge: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.success,
  },
  mainActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 150,
  },
  leaveActionButton: {
    backgroundColor: '#EF4444',
  },
  disabledButton: {
    backgroundColor: colors.textMuted,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  hostBadgeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  hostBadgeText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
});
