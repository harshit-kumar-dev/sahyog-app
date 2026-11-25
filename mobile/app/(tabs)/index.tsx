import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import SearchBar from '@/components/SearchBar';
import UserCard from '@/components/UserCard';
import WorkshopCard from '@/components/WorkshopCard';
import SessionCard from '@/components/SessionCard';
import ProfileAvatar from '@/components/ProfileAvatar';
import SectionHeader from '@/components/SectionHeader';
import { getMe, discover, getWorkshops, getMySessions, joinWorkshop, confirmCompletion, getToken, getSentRequests } from '@/utils/api';

// HomeScreen: Main dashboard showing student credits, search, upcoming sessions, campus mentors and group workshops
export default function HomeScreen() {
  const router = useRouter();

  // State variables for current student, mentors list, workshops, next scheduled session, and search
  const [user, setUser] = useState<any>(null);
  const [mentors, setMentors] = useState<any[]>([]);
  const [workshops, setWorkshops] = useState<any[]>([]);
  const [nextSession, setNextSession] = useState<any>(null);
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Loads profile info, mentors, workshops, and scheduled sessions from backend API
  const loadData = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) {
        router.replace('/login');
        return;
      }

      // Fetch user profile, mentors, workshops, sessions, and sent requests in parallel
      const [meRes, mentorsRes, workshopsRes, sessionsRes, sentRes] = await Promise.all([
        getMe().catch(() => null),
        discover({ type: 'TEACH' }).catch(() => null),
        getWorkshops().catch(() => null),
        getMySessions({ status: 'Scheduled' }).catch(() => null),
        getSentRequests().catch(() => null),
      ]);

      if (meRes?.data?.success) setUser(meRes.data.user);
      if (mentorsRes?.data?.success) setMentors(mentorsRes.data.results.slice(0, 4));
      if (workshopsRes?.data?.success) setWorkshops(workshopsRes.data.workshops.slice(0, 3));
      if (sessionsRes?.data?.success && sessionsRes.data.sessions.length > 0) {
        setNextSession(sessionsRes.data.sessions[0]);
      } else {
        setNextSession(null);
      }
      if (sentRes?.data?.success) {
        setSentRequests(sentRes.data.requests || []);
      }
    } catch (e: any) {
      if (e.response?.status === 401) {
        router.replace('/login');
      }
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Pull-to-refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // Join a campus workshop
  const handleJoinWorkshop = async (id: string) => {
    try {
      await joinWorkshop(id);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error joining workshop');
    }
  };

  // Confirm session completion to transfer credit
  const handleConfirmSession = async (id: string) => {
    try {
      await confirmCompletion(id);
      alert('Session completed! 1 credit transferred.');
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error confirming session');
    }
  };

  // Filter mentors live as student types in the search bar
  const filteredMentors = mentors.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = item.user?.name?.toLowerCase().includes(q);
    const skillMatch = item.skill?.name?.toLowerCase().includes(q);
    const bioMatch = item.user?.bio?.toLowerCase().includes(q);
    return nameMatch || skillMatch || bioMatch;
  });

  // Filter workshops live as student types in the search bar
  const filteredWorkshops = workshops.filter((w) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const titleMatch = w.title?.toLowerCase().includes(q);
    const descMatch = w.description?.toLowerCase().includes(q);
    const locMatch = w.location?.toLowerCase().includes(q);
    return titleMatch || descMatch || locMatch;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Top Header: Prominent Brand Logo & Student Profile */}
        <View style={styles.header}>
          <View style={styles.brandBox}>
            <View style={styles.brandTitleRow}>
              <Image
                source={require('@/assets/images/sahyog-logo.png')}
                style={styles.brandLogoImg}
                resizeMode="cover"
              />
              <Text style={styles.brandLogo}>Sahyog</Text>
            </View>
            <Text style={styles.greetingText} numberOfLines={1}>
              Welcome, {user ? user.name.split(' ')[0] : 'Student'} • Swaminarayan Univ
            </Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.creditPill}
              onPress={() => router.push('/credits')}
              activeOpacity={0.8}
            >
              <Ionicons name="sparkles" size={14} color={colors.primary} />
              <Text style={styles.creditText}>{user ? user.credits : 5} Credits</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/profile' as any)}
              activeOpacity={0.8}
            >
              <ProfileAvatar name={user ? user.name : 'User'} imageUrl={user?.profileImage} gender={user?.gender} size={42} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Global Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={() => {
            if (searchQuery.trim()) {
              router.push({ pathname: '/discover', params: { search: searchQuery.trim() } });
            }
          }}
          placeholder="What skill do you want to learn today?"
          style={styles.searchBar}
        />

        {/* Quick Action Buttons: Teach Skill, Find Mentor, Workshops */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push({ pathname: '/add-skill-modal', params: { type: 'TEACH' } })}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconBox, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="school-outline" size={20} color={colors.primaryDark} />
            </View>
            <Text style={styles.actionLabel}>Teach Skill</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/discover')} activeOpacity={0.8}>
            <View style={[styles.actionIconBox, { backgroundColor: '#F3E8FF' }]}>
              <Ionicons name="search-outline" size={20} color="#7E22CE" />
            </View>
            <Text style={styles.actionLabel}>Find Mentor</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/workshops')} activeOpacity={0.8}>
            <View style={[styles.actionIconBox, { backgroundColor: colors.successLight }]}>
              <Ionicons name="people-outline" size={20} color={colors.success} />
            </View>
            <Text style={styles.actionLabel}>Workshops</Text>
          </TouchableOpacity>
        </View>

        {/* Upcoming Learning Session Card */}
        <SectionHeader
          title="Your Learning"
          actionText={nextSession ? 'View All' : undefined}
          onAction={() => router.push('/activity')}
        />
        {nextSession ? (
          <SessionCard
            session={nextSession}
            currentUserId={user?._id}
            onConfirmCompletion={() => handleConfirmSession(nextSession._id)}
          />
        ) : (
          <View style={styles.emptySessionBox}>
            <Ionicons name="calendar-outline" size={24} color={colors.primary} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.emptySessionTitle}>No upcoming sessions</Text>
              <Text style={styles.emptySessionSubtitle}>
                Request a session with a mentor to start peer learning!
              </Text>
            </View>
            <TouchableOpacity style={styles.findBtn} onPress={() => router.push('/discover')}>
              <Text style={styles.findBtnText}>Find</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Campus Mentors List (Top 3 on Home) */}
        <SectionHeader
          title="Campus Mentors"
          actionText="See All"
          onAction={() =>
            router.push({
              pathname: '/discover',
              params: searchQuery.trim() ? { search: searchQuery.trim() } : undefined,
            })
          }
        />
        {filteredMentors.length > 0 ? (
          filteredMentors.slice(0, 3).map((item) => {
            const activeReq = sentRequests.find(
              (r) =>
                (r.receiverId?._id === item.user?._id || r.receiverId === item.user?._id) &&
                (r.status === 'Pending' || r.status === 'Accepted')
            );
            return (
              <UserCard
                key={item.userSkillId || item._id}
                user={item.user}
                skill={item.skill}
                proficiency={item.proficiency}
                pricingType={item.pricingType}
                fee={item.fee}
                type="TEACH"
                isRequested={!!activeReq}
                requestStatus={activeReq?.status}
                onRequest={() =>
                  router.push({
                    pathname: '/request-modal',
                    params: {
                      receiverId: item.user._id,
                      receiverName: item.user.name,
                      skillId: item.skill._id,
                      skillName: item.skill.name,
                    },
                  })
                }
              />
            );
          })
        ) : (
          <Text style={styles.noResultsText}>No mentors found matching &quot;{searchQuery}&quot;</Text>
        )}

        {/* Group Workshops List (Top 3 on Home) */}
        <SectionHeader title="Group Workshops" actionText="Browse" onAction={() => router.push('/workshops')} />
        {filteredWorkshops.length > 0 ? (
          filteredWorkshops.slice(0, 3).map((w) => (
            <WorkshopCard
              key={w._id}
              workshop={w}
              isJoined={w.participants?.some((p: any) => (p._id || p) === user?._id)}
              onPress={() => router.push({ pathname: '/workshop-details', params: { id: w._id } })}
              onJoin={() => handleJoinWorkshop(w._id)}
            />
          ))
        ) : (
          <Text style={styles.noResultsText}>No workshops found matching &quot;{searchQuery}&quot;</Text>
        )}
      </ScrollView>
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
  content: {
    paddingHorizontal: 20,
    paddingBottom: 95,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  brandBox: {
    flex: 1,
    marginRight: 10,
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandLogoImg: {
    width: 40,
    height: 40,
    borderRadius: 10,
  },
  brandLogo: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.6,
  },
  greetingText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  creditPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  creditText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
  searchBar: {
    marginVertical: 8,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 16,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  emptySessionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptySessionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptySessionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  findBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  findBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  noResultsText: {
    fontSize: 13,
    color: colors.textMuted,
    fontStyle: 'italic',
    paddingVertical: 12,
    textAlign: 'center',
  },
});
