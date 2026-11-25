import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import SessionCard from '@/components/SessionCard';
import StatusBadge from '@/components/StatusBadge';
import ProfileAvatar from '@/components/ProfileAvatar';
import EmptyState from '@/components/EmptyState';
import { getMySessions, getReceivedRequests, getSentRequests, updateRequestStatus, confirmCompletion, getMe } from '@/utils/api';

type TabType = 'sessions' | 'requests' | 'history';

// ActivityScreen: Displays active learning sessions, incoming/outgoing requests, and completed learning history
export default function ActivityScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('sessions');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'TEACHING' | 'LEARNING'>('ALL');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [historySessions, setHistorySessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Load scheduled sessions, completed history, and pending session requests
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await getMe();
      if (meRes.data?.success) {
        setCurrentUser(meRes.data.user);
      }

      // Scheduled active sessions
      const sessRes = await getMySessions({ status: 'Scheduled' });
      if (sessRes.data?.success) {
        setSessions(sessRes.data.sessions);
      }

      // Completed history
      const histRes = await getMySessions({ status: 'Completed' });
      if (histRes.data?.success) {
        setHistorySessions(histRes.data.sessions);
      }

      // Incoming and sent session requests
      const recRes = await getReceivedRequests();
      if (recRes.data?.success) {
        setReceivedRequests(recRes.data.requests);
      }

      const sentRes = await getSentRequests();
      if (sentRes.data?.success) {
        setSentRequests(sentRes.data.requests);
      }
    } catch (e) {
      console.warn('Activity load error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Mark session as finished and award 1 credit
  const handleConfirmCompletion = async (sessionId: string) => {
    try {
      const res = await confirmCompletion(sessionId);
      if (res.data?.success) {
        Alert.alert('Session Completed', res.data.message);
        loadData();
      }
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to complete session');
    }
  };

  // Accept or reject a session request
  const handleRequestAction = async (requestId: string, status: 'Accepted' | 'Rejected') => {
    try {
      const res = await updateRequestStatus(requestId, { status });
      if (res.data?.success) {
        Alert.alert('Success', `Request has been ${status.toLowerCase()}!`);
        loadData();
      }
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update request');
    }
  };

  // Filter activities by student role: All vs Teaching (Mentor) vs Learning (Mentee/Peer)
  const filteredSessions = sessions.filter((s) => {
    if (roleFilter === 'ALL') return true;
    const isTeacher = (s.teacherId?._id || s.teacherId) === currentUser?._id;
    return roleFilter === 'TEACHING' ? isTeacher : !isTeacher;
  });

  const allRequests = [...receivedRequests, ...sentRequests];
  const filteredRequests = allRequests.filter((r) => {
    if (roleFilter === 'ALL') return true;
    const isReceived = (r.receiverId?._id || r.receiverId) === currentUser?._id;
    return roleFilter === 'TEACHING' ? isReceived : !isReceived;
  });

  const filteredHistory = historySessions.filter((s) => {
    if (roleFilter === 'ALL') return true;
    const isTeacher = (s.teacherId?._id || s.teacherId) === currentUser?._id;
    return roleFilter === 'TEACHING' ? isTeacher : !isTeacher;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Screen Title */}
        <View style={styles.header}>
          <Text style={styles.title}>Your Activity</Text>
          <Text style={styles.subtitle}>Track upcoming peer exchanges, requests, and history</Text>
        </View>

        {/* Tab Switcher: Sessions vs Requests vs History */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'sessions' && styles.tabBtnActive]}
            onPress={() => setActiveTab('sessions')}
          >
            <Text style={[styles.tabText, activeTab === 'sessions' && styles.tabTextActive]}>
              Upcoming ({filteredSessions.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'requests' && styles.tabBtnActive]}
            onPress={() => setActiveTab('requests')}
          >
            <Text style={[styles.tabText, activeTab === 'requests' && styles.tabTextActive]}>
              Requests ({filteredRequests.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'history' && styles.tabBtnActive]}
            onPress={() => setActiveTab('history')}
          >
            <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
              History ({filteredHistory.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sub-Filter: Learning vs Teaching Role Filter */}
        <View style={styles.roleFilterRow}>
          <TouchableOpacity
            style={[styles.roleFilterChip, roleFilter === 'ALL' && styles.roleFilterChipActive]}
            onPress={() => setRoleFilter('ALL')}
            activeOpacity={0.7}
          >
            <Text style={[styles.roleFilterText, roleFilter === 'ALL' && styles.roleFilterTextActive]}>
              All Roles
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleFilterChip, roleFilter === 'TEACHING' && styles.roleFilterChipActive]}
            onPress={() => setRoleFilter('TEACHING')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="school-outline"
              size={13}
              color={roleFilter === 'TEACHING' ? '#FFFFFF' : '#475569'}
            />
            <Text style={[styles.roleFilterText, roleFilter === 'TEACHING' && styles.roleFilterTextActive]}>
              Mentoring (Teaching)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleFilterChip, roleFilter === 'LEARNING' && styles.roleFilterChipActive]}
            onPress={() => setRoleFilter('LEARNING')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="book-outline"
              size={13}
              color={roleFilter === 'LEARNING' ? '#FFFFFF' : '#475569'}
            />
            <Text style={[styles.roleFilterText, roleFilter === 'LEARNING' && styles.roleFilterTextActive]}>
              Learning (Mentee / Buddy)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content Display */}
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : activeTab === 'sessions' ? (
          <FlatList
            data={filteredSessions}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <SessionCard
                session={item}
                currentUserId={currentUser?._id}
                onConfirmCompletion={() => handleConfirmCompletion(item._id)}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                icon="calendar-outline"
                title="No Upcoming Sessions"
                description={
                  roleFilter === 'ALL'
                    ? 'Find mentors or accept pending requests to start peer learning!'
                    : `No upcoming sessions found where you are ${roleFilter === 'TEACHING' ? 'teaching' : 'learning'}.`
                }
              />
            }
          />
        ) : activeTab === 'requests' ? (
          <FlatList
            data={filteredRequests}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const isReceived = item.receiverId?._id === currentUser?._id || item.receiverId === currentUser?._id;
              const otherStudent = isReceived ? item.senderId : item.receiverId;

              return (
                <View style={styles.requestCard}>
                  <View style={styles.requestTop}>
                    <View style={styles.directionPill}>
                      <Text style={styles.directionText}>{isReceived ? 'Received' : 'Sent by You'}</Text>
                    </View>
                    <StatusBadge status={item.status} />
                  </View>

                  <View style={styles.personHeader}>
                    <ProfileAvatar name={otherStudent?.name} imageUrl={otherStudent?.profileImage} size={40} />
                    <View style={{ marginLeft: 10, flex: 1 }}>
                      <Text style={styles.personName}>{otherStudent?.name}</Text>
                      <Text style={styles.skillTopic}>{item.skillId?.name || 'Skill Session'}</Text>
                    </View>
                  </View>

                  {item.message ? <Text style={styles.messageText}>&quot;{item.message}&quot;</Text> : null}

                  {item.preferredTime ? (
                    <View style={styles.timeRow}>
                      <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                      <Text style={styles.timeText}>{item.preferredTime}</Text>
                    </View>
                  ) : null}

                  {/* Student Shared Social Profiles (if consented) */}
                  {item.shareSocials && otherStudent?.socialLinks && (
                    <View style={styles.sharedSocialsContainer}>
                      <Text style={styles.sharedSocialsLabel}>Shared Profiles:</Text>
                      <View style={styles.sharedIconsRow}>
                        {otherStudent.socialLinks.linkedin ? (
                          <TouchableOpacity
                            style={styles.socialIconBadge}
                            onPress={() => Linking.openURL(otherStudent.socialLinks.linkedin.startsWith('http') ? otherStudent.socialLinks.linkedin : `https://linkedin.com/in/${otherStudent.socialLinks.linkedin}`)}
                          >
                            <Ionicons name="logo-linkedin" size={15} color="#0A66C2" />
                            <Text style={styles.socialBadgeText}>LinkedIn</Text>
                          </TouchableOpacity>
                        ) : null}
                        {otherStudent.socialLinks.github ? (
                          <TouchableOpacity
                            style={styles.socialIconBadge}
                            onPress={() => Linking.openURL(otherStudent.socialLinks.github.startsWith('http') ? otherStudent.socialLinks.github : `https://github.com/${otherStudent.socialLinks.github}`)}
                          >
                            <Ionicons name="logo-github" size={15} color="#181717" />
                            <Text style={styles.socialBadgeText}>GitHub</Text>
                          </TouchableOpacity>
                        ) : null}
                        {otherStudent.socialLinks.leetcode ? (
                          <TouchableOpacity
                            style={styles.socialIconBadge}
                            onPress={() => Linking.openURL(otherStudent.socialLinks.leetcode.startsWith('http') ? otherStudent.socialLinks.leetcode : `https://leetcode.com/u/${otherStudent.socialLinks.leetcode}`)}
                          >
                            <Ionicons name="code-slash" size={15} color="#FFA116" />
                            <Text style={styles.socialBadgeText}>LeetCode</Text>
                          </TouchableOpacity>
                        ) : null}
                        {otherStudent.socialLinks.instagram ? (
                          <TouchableOpacity
                            style={styles.socialIconBadge}
                            onPress={() => Linking.openURL(otherStudent.socialLinks.instagram.startsWith('http') ? otherStudent.socialLinks.instagram : `https://instagram.com/${otherStudent.socialLinks.instagram}`)}
                          >
                            <Ionicons name="logo-instagram" size={15} color="#E1306C" />
                            <Text style={styles.socialBadgeText}>Instagram</Text>
                          </TouchableOpacity>
                        ) : null}
                        {otherStudent.socialLinks.other1Url ? (
                          <TouchableOpacity
                            style={styles.socialIconBadge}
                            onPress={() => Linking.openURL(otherStudent.socialLinks.other1Url.startsWith('http') ? otherStudent.socialLinks.other1Url : `https://${otherStudent.socialLinks.other1Url}`)}
                          >
                            <Ionicons name="globe-outline" size={15} color={colors.primary} />
                            <Text style={styles.socialBadgeText}>{otherStudent.socialLinks.other1Name || 'Portfolio'}</Text>
                          </TouchableOpacity>
                        ) : null}
                        {otherStudent.socialLinks.other2Url ? (
                          <TouchableOpacity
                            style={styles.socialIconBadge}
                            onPress={() => Linking.openURL(otherStudent.socialLinks.other2Url.startsWith('http') ? otherStudent.socialLinks.other2Url : `https://${otherStudent.socialLinks.other2Url}`)}
                          >
                            <Ionicons name="link-outline" size={15} color={colors.primary} />
                            <Text style={styles.socialBadgeText}>{otherStudent.socialLinks.other2Name || 'Link'}</Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </View>
                  )}

                  {isReceived && item.status === 'Pending' ? (
                    <View style={styles.actionButtonsRow}>
                      <TouchableOpacity
                        style={[styles.btn, styles.rejectBtn]}
                        onPress={() => handleRequestAction(item._id, 'Rejected')}
                      >
                        <Text style={styles.rejectBtnText}>Decline</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.btn, styles.acceptBtn]}
                        onPress={() => handleRequestAction(item._id, 'Accepted')}
                      >
                        <Text style={styles.acceptBtnText}>Accept Request</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              );
            }}
            ListEmptyComponent={
              <EmptyState
                icon="chatbubbles-outline"
                title="No Requests"
                description="When peers request to learn your skills, they will show up here."
              />
            }
          />
        ) : (
          <FlatList
            data={filteredHistory}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <SessionCard session={item} currentUserId={currentUser?._id} />
            )}
            ListEmptyComponent={
              <EmptyState
                icon="checkmark-done-circle-outline"
                title="No Completed Sessions Yet"
                description={
                  roleFilter === 'ALL'
                    ? 'Complete your first 1-on-1 peer session to start building your campus karma!'
                    : `No completed sessions where you were ${roleFilter === 'TEACHING' ? 'mentoring' : 'learning'}.`
                }
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginVertical: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  roleFilterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 8,
  },
  roleFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  roleFilterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roleFilterText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  roleFilterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 95,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  requestTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  directionPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  directionText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  personHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  personName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  skillTopic: {
    fontSize: 12,
    color: colors.primaryDark,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontStyle: 'italic',
    backgroundColor: '#F9FAFB',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  timeText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectBtn: {
    backgroundColor: '#F3F4F6',
  },
  rejectBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  acceptBtn: {
    backgroundColor: colors.primary,
  },
  acceptBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sharedSocialsContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sharedSocialsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sharedIconsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  socialIconBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  socialBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
