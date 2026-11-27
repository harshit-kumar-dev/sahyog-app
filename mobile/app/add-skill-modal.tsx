import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import InputField from '@/components/InputField';
import PrimaryButton from '@/components/PrimaryButton';
import { addUserSkill, getSkills } from '@/utils/api';

const PROFICIENCIES = ['Beginner', 'Intermediate', 'Advanced'];
const CATEGORIES = [
  'Content & Media',
  'Design & UI/UX',
  'Technology & Coding',
  'Communication & Speech',
  'Music & Creative Arts',
  'Fitness & Wellness',
  'Academics & Science',
  'Other',
];

// Concise popular campus trends for students wanting to learn (reduced to top 5)
const LEARN_SKILL_SUGGESTIONS = [
  { name: 'Video Editing & CapCut', category: 'Content & Media' },
  { name: 'Figma & Mobile UI/UX Design', category: 'Design & UI/UX' },
  { name: 'Public Speaking & Speech', category: 'Communication & Speech' },
  { name: 'Full-Stack Web Dev (React / Node)', category: 'Technology & Coding' },
  { name: 'Python & AI Fundamentals', category: 'Technology & Coding' },
];

// Curated campus-trending skills for mentors offering to teach
const TEACH_SKILL_SUGGESTIONS = [
  { name: 'Video Editing & CapCut', category: 'Content & Media' },
  { name: 'Figma & Mobile UI/UX Design', category: 'Design & UI/UX' },
  { name: 'Public Speaking & Stage Presence', category: 'Communication & Speech' },
  { name: 'Full-Stack Web Dev (React / Node)', category: 'Technology & Coding' },
  { name: 'Python & AI Prompt Engineering', category: 'Technology & Coding' },
  { name: 'Photography & Editing', category: 'Content & Media' },
];

// Curated topics for collaborative study buddies
const CO_STUDY_SUGGESTIONS = [
  { name: 'LeetCode & DSA Problem Solving', category: 'Technology & Coding' },
  { name: 'System Design Interview Prep', category: 'Technology & Coding' },
  { name: 'GATE & Competitive Exam Prep', category: 'Academics & Science' },
  { name: 'Machine Learning Research', category: 'Technology & Coding' },
  { name: 'English Speaking & GD Practice', category: 'Communication & Speech' },
];

// AddSkillModalScreen: Modal allowing students to list skills they teach, want to learn, or study goals
export default function AddSkillModalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const initialType = (params.type as 'TEACH' | 'LEARN' | 'CO_STUDY') || 'TEACH';

  // Form states: type, skill name, category, proficiency, description, and mentorship pricing (free vs paid)
  const [type, setType] = useState<'TEACH' | 'LEARN' | 'CO_STUDY'>(initialType);
  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState('Content & Media');
  const [proficiency, setProficiency] = useState('Intermediate');
  const [pricingType, setPricingType] = useState<'FREE' | 'PAID'>('FREE');
  const [fee, setFee] = useState('');
  const [description, setDescription] = useState('');
  const [shareSocials, setShareSocials] = useState(true);
  const [loading, setLoading] = useState(false);
  const [predefinedSkills, setPredefinedSkills] = useState<any[]>([]);

  // Fetch predefined skills for selected category
  useEffect(() => {
    const fetchPredefined = async () => {
      try {
        const res = await getSkills({ category });
        if (res.data?.success) {
          setPredefinedSkills(res.data.skills);
        }
      } catch (e) {
        console.warn('Predefined skills fetch error', e);
      }
    };
    fetchPredefined();
  }, [category]);

  // Submits the skill to student portfolio
  const handleAdd = async () => {
    if (!skillName.trim()) {
      Alert.alert('Required', 'Please enter or select a skill name.');
      return;
    }

    if (type === 'TEACH' && pricingType === 'PAID') {
      const numFee = Number(fee);
      if (isNaN(numFee) || numFee <= 0) {
        Alert.alert('Fee Required', 'Please enter a valid session fee (in ₹) for paid mentorship.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await addUserSkill({
        skillName: skillName.trim(),
        category,
        type,
        proficiency,
        pricingType: type === 'TEACH' ? pricingType : 'FREE',
        fee: type === 'TEACH' && pricingType === 'PAID' ? Number(fee) : 0,
        description,
        shareSocials: type === 'TEACH' ? true : shareSocials,
      });

      if (res.data?.success) {
        Alert.alert(
          'Goal Added Successfully',
          `"${skillName}" has been added to your ${
            type === 'TEACH' ? 'teaching skills' : type === 'CO_STUDY' ? 'collaborative study goals' : 'learning goals'
          }.`,
          [{ text: 'Done', onPress: () => router.back() }]
        );
      }
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to add skill.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Mode Switcher: Teach vs Learn vs Collaborative Study Goal */}
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, type === 'TEACH' && styles.toggleBtnActive]}
              onPress={() => setType('TEACH')}
            >
              <Text style={[styles.toggleText, type === 'TEACH' && styles.toggleTextActive]}>
                I Can Teach
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, type === 'LEARN' && styles.toggleBtnActive]}
              onPress={() => setType('LEARN')}
            >
              <Text style={[styles.toggleText, type === 'LEARN' && styles.toggleTextActive]}>
                Want to Learn
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, type === 'CO_STUDY' && styles.toggleBtnActive]}
              onPress={() => setType('CO_STUDY')}
            >
              <Text style={[styles.toggleText, type === 'CO_STUDY' && styles.toggleTextActive]}>
                Study Buddy
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick Creative Non-Academic Skill Suggestions */}
          <View style={styles.suggestionsContainer}>
            <View style={styles.suggestionsHeader}>
              <Ionicons name="sparkles" size={14} color={colors.primary} />
              <Text style={styles.suggestionsTitle}>
                {type === 'CO_STUDY'
                  ? 'Popular Study Buddy Goals:'
                  : type === 'LEARN'
                  ? 'Trending Skills on Campus (Top Picks):'
                  : 'Popular Teaching Categories:'}
              </Text>
            </View>
            <View style={styles.suggestionsRow}>
              {(type === 'CO_STUDY'
                ? CO_STUDY_SUGGESTIONS
                : type === 'LEARN'
                ? LEARN_SKILL_SUGGESTIONS
                : TEACH_SKILL_SUGGESTIONS
              ).map((item) => (
                <TouchableOpacity
                  key={item.name}
                  style={[styles.suggestionChip, skillName === item.name && styles.suggestionChipActive]}
                  onPress={() => {
                    setSkillName(item.name);
                    setCategory(item.category);
                  }}
                >
                  <Text style={[styles.suggestionText, skillName === item.name && styles.suggestionTextActive]}>
                    + {item.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Skill Name Input */}
          <InputField
            label="Skill Name"
            placeholder="e.g. Video Editing, UI/UX, Public Speaking, Guitar..."
            value={skillName}
            onChangeText={setSkillName}
          />

          {/* Category Chips */}
          <Text style={styles.fieldLabel}>Skill Category</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, category === cat && styles.chipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Proficiency Level Selector */}
          <Text style={styles.fieldLabel}>Your Experience Level</Text>
          <View style={styles.chipRow}>
            {PROFICIENCIES.map((lvl) => (
              <TouchableOpacity
                key={lvl}
                style={[styles.chip, proficiency === lvl && styles.chipActive]}
                onPress={() => setProficiency(lvl)}
              >
                <Text style={[styles.chipText, proficiency === lvl && styles.chipTextActive]}>{lvl}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Pricing Option: Free (Peer Credit) vs Paid Mentorship (Only for Teach mode) */}
          {type === 'TEACH' ? (
            <View style={styles.pricingSection}>
              <Text style={styles.fieldLabel}>Session Mentorship Pricing</Text>
              <View style={styles.pricingToggleRow}>
                <TouchableOpacity
                  style={[styles.pricingOption, pricingType === 'FREE' && styles.pricingOptionActive]}
                  onPress={() => setPricingType('FREE')}
                >
                  <Ionicons
                    name="sparkles"
                    size={16}
                    color={pricingType === 'FREE' ? '#FFFFFF' : colors.primaryDark}
                  />
                  <View style={{ marginLeft: 6 }}>
                    <Text style={[styles.pricingTitle, pricingType === 'FREE' && styles.pricingTitleActive]}>
                      Free (Peer Credit)
                    </Text>
                    <Text style={[styles.pricingSub, pricingType === 'FREE' && styles.pricingSubActive]}>
                      1 Credit exchange
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.pricingOption, pricingType === 'PAID' && styles.pricingOptionActive]}
                  onPress={() => setPricingType('PAID')}
                >
                  <Ionicons
                    name="cash-outline"
                    size={16}
                    color={pricingType === 'PAID' ? '#FFFFFF' : colors.textPrimary}
                  />
                  <View style={{ marginLeft: 6 }}>
                    <Text style={[styles.pricingTitle, pricingType === 'PAID' && styles.pricingTitleActive]}>
                      Paid Mentorship
                    </Text>
                    <Text style={[styles.pricingSub, pricingType === 'PAID' && styles.pricingSubActive]}>
                      Set session fee
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              {pricingType === 'PAID' ? (
                <View style={{ marginTop: 10 }}>
                  <InputField
                    label="Mentorship Fee (₹ per 1-hour session)"
                    placeholder="e.g. 150 or 250"
                    keyboardType="numeric"
                    value={fee}
                    onChangeText={setFee}
                  />
                </View>
              ) : null}
            </View>
          ) : null}

          {/* Short Note / Description */}
          <InputField
            label={
              type === 'CO_STUDY'
                ? 'Collaborative Study Plan (What do you want to study together?)'
                : type === 'LEARN'
                ? 'Current Knowledge & Prior Experience (What have you done till now?)'
                : 'What will you cover?'
            }
            placeholder={
              type === 'CO_STUDY'
                ? 'e.g. Looking for a study buddy to solve 2-3 LeetCode problems daily, discuss DSA topics, and prepare for interviews...'
                : type === 'LEARN'
                ? 'e.g. Completed online syntax tutorials, built basic layouts, or starting as a total beginner...'
                : 'e.g. Hands-on coding exercises, design fundamentals, portfolio review...'
            }
            multiline
            numberOfLines={3}
            value={description}
            onChangeText={setDescription}
          />

          {/* Social Profiles Sharing Consent Tick Box for Study Buddy / Learner */}
          {(type === 'LEARN' || type === 'CO_STUDY') && (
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
                <Text style={styles.consentTitle}>
                  {type === 'CO_STUDY'
                    ? 'Share my social & coding links with study buddies'
                    : 'Share my social & coding links with mentors'}
                </Text>
                <Text style={styles.consentSub}>
                  {type === 'CO_STUDY'
                    ? 'Allows study partners to see your GitHub, LeetCode, and LinkedIn profiles to coordinate study sessions.'
                    : 'Allows potential mentors to see your connected LinkedIn, GitHub, LeetCode, and portfolio links.'}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          <PrimaryButton
            title={
              type === 'TEACH'
                ? 'Offer to Teach Skill'
                : type === 'CO_STUDY'
                ? 'Add Study Buddy Goal'
                : 'Request to Learn Skill'
            }
            onPress={handleAdd}
            loading={loading}
            style={{ marginTop: 14 }}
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
    paddingBottom: 40,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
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
  suggestionsContainer: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  suggestionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  suggestionsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  suggestionChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  suggestionChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  suggestionText: {
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  suggestionTextActive: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
    marginTop: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  pricingSection: {
    marginBottom: 16,
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pricingToggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pricingOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pricingOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pricingTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pricingTitleActive: {
    color: '#FFFFFF',
  },
  pricingSub: {
    fontSize: 10,
    color: colors.textMuted,
  },
  pricingSubActive: {
    color: '#FFE7D6',
  },
  consentCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
    marginBottom: 8,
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
