import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { discoverNearby } from '@/utils/api';
import ProfileAvatar from '@/components/ProfileAvatar';

// MapScreen: Campus study zones and nearby mentors with interactive map pins and scrollable directory
export default function MapScreen() {
  const router = useRouter();
  const [points, setPoints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState<any>(null);

  // Fetch campus study zones and active peer locations
  useEffect(() => {
    const fetchNearby = async () => {
      try {
        const res = await discoverNearby();
        if (res.data?.success) {
          setPoints(res.data.points);
          if (res.data.points.length > 0) {
            setSelectedZone(res.data.points[0]);
          }
        }
      } catch (e) {
        console.warn('Map points error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchNearby();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Campus Map Discovery</Text>
          <Text style={styles.subtitle}>Find active study pods, discussion halls, and nearby mentors</Text>
        </View>

        {/* Visual Map Canvas with Interactive Campus Pins */}
        <View style={styles.mapCanvas}>
          <View style={styles.mapGrid}>
            <View style={styles.campusCenter}>
              <Ionicons name="school" size={24} color="#CBD5E1" />
              <Text style={styles.campusLabel}>Swaminarayan University, Gandhinagar</Text>
            </View>

            {/* Render pins across campus study hubs */}
            {points.map((p, index) => {
              const isSelected = selectedZone?.id === p.id;
              const positions = [
                { top: '18%', left: '25%' },
                { top: '35%', left: '70%' },
                { top: '65%', left: '20%' },
                { top: '75%', left: '60%' },
                { top: '48%', left: '42%' },
                { top: '22%', left: '78%' },
              ];
              const pos = positions[index % positions.length];

              return (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.pin, pos, isSelected && styles.pinActive]}
                  onPress={() => setSelectedZone(p)}
                >
                  <Ionicons
                    name="location"
                    size={isSelected ? 28 : 22}
                    color={isSelected ? colors.primaryDark : colors.primary}
                  />
                  <View style={styles.pinBubble}>
                    <Text style={styles.pinSkill} numberOfLines={1}>
                      {p.skill}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Selected Campus Zone Featured Card */}
        {selectedZone ? (
          <View style={styles.selectedCard}>
            <View style={styles.cardHeader}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{selectedZone.category || 'Peer Learning'}</Text>
              </View>
              <Text style={styles.distanceText}>{selectedZone.distance || '120m away'}</Text>
            </View>

            <Text style={styles.zoneTitle}>{selectedZone.skill || selectedZone.title}</Text>
            <Text style={styles.zoneLoc}>
              <Ionicons name="location-outline" size={14} color={colors.textSecondary} /> {selectedZone.zone}
            </Text>

            <View style={styles.mentorRow}>
              <ProfileAvatar name={selectedZone.mentorName || selectedZone.user?.name || 'Mentor'} gender={selectedZone.gender || selectedZone.user?.gender} size={36} />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.mentorName} numberOfLines={1}>
                  Mentor: {selectedZone.mentorName || selectedZone.user?.name || 'Student Mentor'}
                </Text>
                <Text style={styles.mentorCollege} numberOfLines={1}>
                  {selectedZone.college || 'Swaminarayan University, Gandhinagar'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.connectBtn}
                onPress={() =>
                  router.push({
                    pathname: '/request-modal',
                    params: {
                      receiverId: selectedZone.mentorId || selectedZone.user?._id,
                      receiverName: selectedZone.mentorName || selectedZone.user?.name,
                      skillId: selectedZone.skillId || selectedZone.id,
                      skillName: selectedZone.skill,
                    },
                  })
                }
              >
                <Text style={styles.connectBtnText}>Connect</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Scrollable Directory of All Mentors */}
        <View style={styles.mentorsSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>All Nearby Campus Mentors ({points.length})</Text>
            <Text style={styles.sectionSub}>Tap any student or pin to schedule learning</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 20 }} />
          ) : (
            points.map((p) => {
              const isSelected = selectedZone?.id === p.id;
              const mentorName = p.mentorName || p.user?.name || 'Student Mentor';
              return (
                <TouchableOpacity
                  key={`list-${p.id}`}
                  style={[styles.mentorListCard, isSelected && styles.mentorListCardActive]}
                  onPress={() => setSelectedZone(p)}
                  activeOpacity={0.8}
                >
                  <ProfileAvatar name={mentorName} gender={p.gender || p.user?.gender} size={46} />
                  <View style={styles.mentorListInfo}>
                    <Text style={styles.skillHeading} numberOfLines={1}>
                      {p.skill || 'Campus Skill'}
                    </Text>
                    <Text style={styles.mentorSubName} numberOfLines={1}>
                      Mentor: {mentorName}
                    </Text>
                    <Text style={styles.mentorListLoc} numberOfLines={1}>
                      <Ionicons name="location-outline" size={13} color={colors.textSecondary} /> {p.zone} • {p.distance || 'Campus Hub'}
                    </Text>
                    <Text style={styles.mentorListCollege} numberOfLines={1}>
                      {p.college || 'Swaminarayan University, Gandhinagar'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.connectSmallBtn}
                    onPress={() =>
                      router.push({
                        pathname: '/request-modal',
                        params: {
                          receiverId: p.mentorId || p.user?._id,
                          receiverName: mentorName,
                          skillId: p.skillId || p.id,
                          skillName: p.skill,
                        },
                      })
                    }
                  >
                    <Text style={styles.connectSmallBtnText}>Connect</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })
          )}
        </View>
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
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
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
  mapCanvas: {
    height: 250,
    marginHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    position: 'relative',
  },
  mapGrid: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  campusCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.6,
  },
  campusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 6,
    textAlign: 'center',
  },
  pin: {
    position: 'absolute',
    alignItems: 'center',
  },
  pinActive: {
    transform: [{ scale: 1.15 }],
  },
  pinBubble: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginTop: -2,
    maxWidth: 90,
  },
  pinSkill: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  selectedCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  distanceText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  zoneTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  zoneLoc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  mentorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  mentorName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  mentorCollege: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  connectBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  connectBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  /* Mentors Scrollable Section */
  mentorsSection: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionHeaderRow: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  sectionSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  mentorListCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  mentorListCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFFBF7',
  },
  mentorListInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  skillHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  mentorSubName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
    marginTop: 2,
    marginBottom: 2,
  },
  mentorListTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  mentorListName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  skillPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  skillPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  mentorListLoc: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  mentorListCollege: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  connectSmallBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  connectSmallBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
