import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import SearchBar from '@/components/SearchBar';
import WorkshopCard from '@/components/WorkshopCard';
import EmptyState from '@/components/EmptyState';
import { getWorkshops, joinWorkshop, leaveWorkshop, getMe } from '@/utils/api';

const WORKSHOP_CATEGORIES = [
  'All',
  'Technology',
  'Design',
  'Communication',
  'Academics',
  'Content Creation',
  'Other',
];

// WorkshopsScreen: Campus group workshop catalog with search, category filters and registration
export default function WorkshopsScreen() {
  const router = useRouter();

  // State: workshops list, logged in user, category filter, search string and loading state
  const [workshops, setWorkshops] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load workshops matching current category and search keyword
  const loadData = useCallback(async () => {
    try {
      const [meRes, workshopsRes] = await Promise.all([
        getMe().catch(() => ({ data: null })),
        getWorkshops({
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          search: search.trim() || undefined,
        }),
      ]);

      if (meRes.data?.success) {
        setCurrentUser(meRes.data.user);
      }
      if (workshopsRes.data?.success) {
        setWorkshops(workshopsRes.data.workshops);
      }
    } catch (e) {
      console.warn('Error loading workshops:', e);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleJoin = async (id: string) => {
    try {
      await joinWorkshop(id);
      loadData();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Error joining workshop');
    }
  };

  const handleLeave = async (id: string) => {
    try {
      await leaveWorkshop(id);
      loadData();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Error leaving workshop');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <View style={styles.container}>
        {/* Header subtitle */}
        <View style={styles.header}>
          <Text style={styles.heading}>Campus Group Workshops</Text>
          <Text style={styles.subheading}>
            Hands-on learning sessions organized by peers at Swaminarayan University
          </Text>
        </View>

        {/* Search */}
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search workshops by topic or venue..."
          style={styles.searchBar}
        />

        {/* Categories Bar */}
        <View style={styles.categoriesContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          >
            {WORKSHOP_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryChip, active && styles.categoryChipActive]}
                  onPress={() => setSelectedCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.categoryText, active && styles.categoryTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Workshop List */}
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={workshops}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            renderItem={({ item }) => {
              const isJoined = item.participants?.some((p: any) => (p._id || p) === currentUser?._id);
              return (
                <WorkshopCard
                  workshop={item}
                  isJoined={isJoined}
                  onPress={() => router.push({ pathname: '/workshop-details', params: { id: item._id } })}
                  onJoin={() => handleJoin(item._id)}
                  onLeave={() => handleLeave(item._id)}
                />
              );
            }}
            ListEmptyComponent={
              <EmptyState
                icon="people-outline"
                title="No Workshops Found"
                description={
                  search
                    ? `No workshops matched "${search}". Try searching for another topic.`
                    : 'No upcoming group workshops in this category right now.'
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
    paddingTop: 12,
    paddingBottom: 8,
  },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  subheading: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  searchBar: {
    marginHorizontal: 20,
    marginVertical: 12,
  },
  categoriesContainer: {
    height: 48,
    marginBottom: 8,
  },
  categoriesList: {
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
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  categoryTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
