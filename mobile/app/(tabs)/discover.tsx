import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import SearchBar from '@/components/SearchBar';
import UserCard from '@/components/UserCard';
import EmptyState from '@/components/EmptyState';
import { discover, getSentRequests } from '@/utils/api';

// Skill category filter options
const CATEGORIES = [
  'All',
  'Technology',
  'Design',
  'Communication',
  'Content Creation',
  'Academics',
  'Other',
];

// DiscoverScreen: Allows students to browse mentors offering to teach or study buddies wanting to learn
export default function DiscoverScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ search?: string; type?: string }>();

  // State: search query, active category chip, Teach vs Learn vs Study Buddy toggle, results array
  const [search, setSearch] = useState(params.search || '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [type, setType] = useState<'TEACH' | 'LEARN' | 'CO_STUDY'>(
    params.type === 'CO_STUDY' ? 'CO_STUDY' : params.type === 'LEARN' ? 'LEARN' : 'TEACH'
  );
  const [results, setResults] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Sync search state if navigated with new query parameters
  useEffect(() => {
    if (params.search !== undefined && params.search !== search) {
      setSearch(params.search);
    }
  }, [params.search]);

  // Queries backend discover API with active search term, category and type
  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const [res, sentRes] = await Promise.all([
        discover({
          query: search || undefined,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          type,
        }),
        getSentRequests().catch(() => null),
      ]);
      if (res.data?.success) {
        setResults(res.data.results);
      }
      if (sentRes?.data?.success) {
        setSentRequests(sentRes.data.requests || []);
      }
    } catch (e) {
      console.warn('Discover fetch error:', e);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, type]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Title Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Discover Campus Skills</Text>
          <Text style={styles.subtitle}>
            {type === 'TEACH'
              ? 'Find mentors who can teach what you want to learn'
              : type === 'CO_STUDY'
              ? 'Connect with peers to prepare and practice topics together'
              : 'Find students seeking mentorship and share your knowledge'}
          </Text>
        </View>

        {/* Search Bar */}
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search by skill name (e.g. React Native, UI/UX)..."
          style={styles.searchBar}
        />

        {/* 3-Way Mode Switcher: Mentors vs Learners vs Study Buddies */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, type === 'TEACH' && styles.toggleBtnActive]}
            onPress={() => setType('TEACH')}
          >
            <Ionicons name="school-outline" size={15} color={type === 'TEACH' ? '#FFFFFF' : '#374151'} />
            <Text style={[styles.toggleText, type === 'TEACH' && styles.toggleTextActive]}>
              Mentors
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.toggleBtn, type === 'LEARN' && styles.toggleBtnActive]}
            onPress={() => setType('LEARN')}
          >
            <Ionicons name="book-outline" size={15} color={type === 'LEARN' ? '#FFFFFF' : '#374151'} />
            <Text style={[styles.toggleText, type === 'LEARN' && styles.toggleTextActive]}>
              Learners
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.toggleBtn, type === 'CO_STUDY' && styles.toggleBtnActive]}
            onPress={() => setType('CO_STUDY')}
          >
            <Ionicons name="people-outline" size={15} color={type === 'CO_STUDY' ? '#FFFFFF' : '#374151'} />
            <Text style={[styles.toggleText, type === 'CO_STUDY' && styles.toggleTextActive]}>
              Study Buddies
            </Text>
          </TouchableOpacity>
        </View>

        {/* Horizontal Category Pill List */}
        <View style={styles.categoryContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryChip, active && styles.categoryChipActive]}
                  onPress={() => setSelectedCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Mentors / Peers Result List */}
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.userSkillId}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const activeReq = sentRequests.find(
                (r) =>
                  (r.receiverId?._id === item.user?._id || r.receiverId === item.user?._id) &&
                  (r.status === 'Pending' || r.status === 'Accepted')
              );
              return (
                <UserCard
                  user={item.user}
                  skill={item.skill}
                  type={item.type}
                  proficiency={item.proficiency}
                  pricingType={item.pricingType}
                  fee={item.fee}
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
                        intent: item.type === 'CO_STUDY' ? 'CO_STUDY' : item.type === 'LEARN' ? 'TEACH' : 'LEARN',
                      },
                    })
                  }
                />
              );
            }}
            ListEmptyComponent={
              <EmptyState
                icon="search"
                title={
                  type === 'TEACH'
                    ? 'No mentors found'
                    : type === 'CO_STUDY'
                    ? 'No study buddies found'
                    : 'No learners found'
                }
                description={
                  search
                    ? `No peer found matching "${search}". Be the first to add this skill!`
                    : type === 'TEACH'
                    ? 'No mentors found in this category right now.'
                    : type === 'CO_STUDY'
                    ? 'No collaborative study goals found in this category right now.'
                    : 'No students currently looking for a mentor in this category.'
                }
                actionTitle={
                  type === 'TEACH'
                    ? 'Offer to Teach'
                    : type === 'CO_STUDY'
                    ? 'Add Study Buddy Goal'
                    : 'Add Learning Goal'
                }
                onAction={() =>
                  router.push({
                    pathname: '/add-skill-modal',
                    params: { type },
                  })
                }
              />
            }
          />
        )}

        {/* Floating Add Study Buddy Button in bottom right corner */}
        {type === 'LEARN' && (
          <TouchableOpacity
            style={styles.addBuddyFab}
            onPress={() => router.push({ pathname: '/add-skill-modal', params: { type: 'LEARN' } })}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
            <Text style={styles.addBuddyFabText}>Join as Study Buddy</Text>
          </TouchableOpacity>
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
  searchBar: {
    marginHorizontal: 20,
    marginVertical: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  toggleBtnActive: {
    backgroundColor: colors.primary,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  toggleTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  categoryContainer: {
    height: 52,
    marginBottom: 4,
  },
  categoryList: {
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  categoryChipTextActive: {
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
  addBuddyFab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 28,
    gap: 6,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  addBuddyFabText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
