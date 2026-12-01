import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl, TextInput, Linking, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import ProfileAvatar from '@/components/ProfileAvatar';
import SkillChip from '@/components/SkillChip';
import SectionHeader from '@/components/SectionHeader';
import { getMe, getMyUserSkills, deleteUserSkill, updateProfile, removeToken } from '@/utils/api';

// ProfileScreen: Student portfolio displaying karma credits, study buddy goals, social profiles, and settings
export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [teachSkills, setTeachSkills] = useState<any[]>([]);
  const [learnSkills, setLearnSkills] = useState<any[]>([]);
  const [coStudyGoals, setCoStudyGoals] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Social handles state
  const [isEditingSocials, setIsEditingSocials] = useState(false);
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [leetcode, setLeetcode] = useState('');
  const [instagram, setInstagram] = useState('');
  const [other1Name, setOther1Name] = useState('');
  const [other1Url, setOther1Url] = useState('');
  const [other2Name, setOther2Name] = useState('');
  const [other2Url, setOther2Url] = useState('');
  const [savingSocials, setSavingSocials] = useState(false);

  // Profile name editing state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Opens the edit name modal
  const handleOpenEditProfile = () => {
    setNameInput(user?.name || '');
    setIsEditingProfile(true);
  };

  // Saves updated name to backend
  const handleSaveProfileDetails = async () => {
    if (!nameInput.trim()) {
      Alert.alert('Validation Error', 'Name cannot be empty.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await updateProfile({
        name: nameInput.trim(),
      });
      if (res.data?.success) {
        setUser((prev: any) => ({
          ...prev,
          name: nameInput.trim(),
        }));
        setIsEditingProfile(false);
        Alert.alert('Profile Updated', 'Student name updated successfully!');
      }
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update student name.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Load student profile and configured skills
  const loadProfile = useCallback(async () => {
    try {
      const meRes = await getMe();
      if (meRes.data?.success) {
        const u = meRes.data.user;
        setUser(u);
        setLinkedin(u.socialLinks?.linkedin || '');
        setGithub(u.socialLinks?.github || '');
        setLeetcode(u.socialLinks?.leetcode || '');
        setInstagram(u.socialLinks?.instagram || '');
        setOther1Name(u.socialLinks?.other1Name || '');
        setOther1Url(u.socialLinks?.other1Url || '');
        setOther2Name(u.socialLinks?.other2Name || '');
        setOther2Url(u.socialLinks?.other2Url || '');
      }
      const skillsRes = await getMyUserSkills();
      if (skillsRes.data?.success) {
        setTeachSkills(skillsRes.data.teach || []);
        setLearnSkills(skillsRes.data.learn || []);
        setCoStudyGoals(skillsRes.data.coStudy || []);
      }
    } catch (e) {
      console.warn('Profile fetch error:', e);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  // Student selects their gender
  const handleSelectGender = async (gender: 'male' | 'female' | 'other') => {
    try {
      const res = await updateProfile({ gender });
      if (res.data?.success) {
        setUser((prev: any) => ({ ...prev, gender }));
        Alert.alert('Gender Updated', `Your profile is now set to ${gender}.`);
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to update gender preference.');
    }
  };

  // Saves social media handles to database
  const handleSaveSocials = async () => {
    setSavingSocials(true);
    try {
      const res = await updateProfile({
        socialLinks: {
          linkedin: linkedin.trim(),
          github: github.trim(),
          leetcode: leetcode.trim(),
          instagram: instagram.trim(),
          other1Name: other1Name.trim(),
          other1Url: other1Url.trim(),
          other2Name: other2Name.trim(),
          other2Url: other2Url.trim(),
        },
      });
      if (res.data?.success) {
        setUser((prev: any) => ({
          ...prev,
          socialLinks: {
            linkedin: linkedin.trim(),
            github: github.trim(),
            leetcode: leetcode.trim(),
            instagram: instagram.trim(),
            other1Name: other1Name.trim(),
            other1Url: other1Url.trim(),
            other2Name: other2Name.trim(),
            other2Url: other2Url.trim(),
          },
        }));
        setIsEditingSocials(false);
        Alert.alert('Success', 'Social platform links updated successfully!');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to save social links.');
    } finally {
      setSavingSocials(false);
    }
  };

  // Opens external social profile link in web browser
  const handleOpenLink = (url: string, prefix: string) => {
    if (!url) return;
    const finalUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `${prefix}${url}`;
    Linking.openURL(finalUrl).catch(() => Alert.alert('Invalid Link', `Could not open ${finalUrl}`));
  };

  // Delete skill from profile
  const handleDeleteSkill = (userSkillId: string, name: string) => {
    Alert.alert('Remove Skill', `Are you sure you want to remove "${name}" from your profile?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteUserSkill(userSkillId);
            loadProfile();
          } catch (e) {
            Alert.alert('Error', 'Failed to remove skill');
          }
        },
      },
    ]);
  };

  // Securely log out and redirect to Login screen
  const handleLogout = async () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of Sahyog?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await removeToken();
          router.replace('/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Student Profile Header Card */}
        <View style={styles.profileHeader}>
          <ProfileAvatar name={user ? user.name : 'Student'} imageUrl={user?.profileImage} gender={user?.gender} size={76} />
          <Text style={styles.profileName}>{user ? user.name : 'Campus Member'}</Text>
          <Text style={styles.profileCollege}>{user?.college || 'Swaminarayan University, Gandhinagar'}</Text>

          {/* Edit Name Button */}
          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={handleOpenEditProfile}
            activeOpacity={0.8}
          >
            <Ionicons name="create-outline" size={14} color={colors.primary} />
            <Text style={styles.editProfileBtnText}>Edit Name</Text>
          </TouchableOpacity>

          {user?.bio ? <Text style={styles.profileBio}>{user.bio}</Text> : null}

          {/* Credits and Karma Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{user ? user.credits : 5}</Text>
              <Text style={styles.statLabel}>Credits</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{user ? user.sessionsTaughtCount : 0}</Text>
              <Text style={styles.statLabel}>Taught</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{user ? user.sessionsLearnedCount : 0}</Text>
              <Text style={styles.statLabel}>Learned</Text>
            </View>
          </View>
        </View>

        {/* Clean Gender Selection Chips (Without Cartoon Avatar Images) */}
        <View style={styles.genderSelectSection}>
          <Text style={styles.sectionHeaderTitle}>Select Gender</Text>
          <View style={styles.genderRow}>
            <TouchableOpacity
              style={[styles.genderChip, user?.gender === 'male' && styles.genderChipActive]}
              onPress={() => handleSelectGender('male')}
              activeOpacity={0.7}
            >
              <Ionicons
                name={user?.gender === 'male' ? 'checkmark-circle' : 'male-outline'}
                size={16}
                color={user?.gender === 'male' ? '#FFFFFF' : '#374151'}
              />
              <Text style={[styles.genderChipText, user?.gender === 'male' && styles.genderChipTextActive]}>
                Male
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.genderChip, user?.gender === 'female' && styles.genderChipActive]}
              onPress={() => handleSelectGender('female')}
              activeOpacity={0.7}
            >
              <Ionicons
                name={user?.gender === 'female' ? 'checkmark-circle' : 'female-outline'}
                size={16}
                color={user?.gender === 'female' ? '#FFFFFF' : '#374151'}
              />
              <Text style={[styles.genderChipText, user?.gender === 'female' && styles.genderChipTextActive]}>
                Female
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.genderChip, user?.gender === 'other' && styles.genderChipActive]}
              onPress={() => handleSelectGender('other')}
              activeOpacity={0.7}
            >
              <Ionicons
                name={user?.gender === 'other' ? 'checkmark-circle' : 'radio-button-off'}
                size={16}
                color={user?.gender === 'other' ? '#FFFFFF' : '#374151'}
              />
              <Text style={[styles.genderChipText, user?.gender === 'other' && styles.genderChipTextActive]}>
                Other
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Social Platforms & Coding Portfolios Card */}
        <View style={styles.socialCard}>
          <View style={styles.socialCardHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="share-social-outline" size={17} color={colors.primary} />
              <Text style={styles.sectionHeaderTitle}>Social & Coding Profiles</Text>
            </View>
            <TouchableOpacity onPress={() => setIsEditingSocials(!isEditingSocials)} activeOpacity={0.7}>
              <Text style={styles.editActionText}>{isEditingSocials ? 'Cancel' : 'Edit Links'}</Text>
            </TouchableOpacity>
          </View>

          {isEditingSocials ? (
            <View style={styles.socialEditForm}>
              <View style={styles.inputGroup}>
                <View style={styles.inputIconLabel}>
                  <Ionicons name="logo-linkedin" size={16} color="#0A66C2" />
                  <Text style={styles.inputLabelText}>LinkedIn Profile URL</Text>
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="https://linkedin.com/in/username"
                  placeholderTextColor="#94A3B8"
                  value={linkedin}
                  onChangeText={setLinkedin}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.inputIconLabel}>
                  <Ionicons name="logo-github" size={16} color="#181717" />
                  <Text style={styles.inputLabelText}>GitHub Username / URL</Text>
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="https://github.com/username"
                  placeholderTextColor="#94A3B8"
                  value={github}
                  onChangeText={setGithub}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.inputIconLabel}>
                  <Ionicons name="code-slash" size={16} color="#FFA116" />
                  <Text style={styles.inputLabelText}>LeetCode Profile</Text>
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="https://leetcode.com/u/username"
                  placeholderTextColor="#94A3B8"
                  value={leetcode}
                  onChangeText={setLeetcode}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.inputIconLabel}>
                  <Ionicons name="logo-instagram" size={16} color="#E1306C" />
                  <Text style={styles.inputLabelText}>Instagram Handle</Text>
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. username"
                  placeholderTextColor="#94A3B8"
                  value={instagram}
                  onChangeText={setInstagram}
                  autoCapitalize="none"
                />
              </View>

              {/* Other Relevant Platform 1 */}
              <View style={styles.inputGroup}>
                <View style={styles.inputIconLabel}>
                  <Ionicons name="globe-outline" size={16} color={colors.primary} />
                  <Text style={styles.inputLabelText}>Other Relevant Platform 1 (e.g. Portfolio / Behance / X)</Text>
                </View>
                <TextInput
                  style={[styles.textInput, { marginBottom: 4 }]}
                  placeholder="Platform Name (e.g. Portfolio, Behance, X)"
                  placeholderTextColor="#94A3B8"
                  value={other1Name}
                  onChangeText={setOther1Name}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="https://..."
                  placeholderTextColor="#94A3B8"
                  value={other1Url}
                  onChangeText={setOther1Url}
                  autoCapitalize="none"
                />
              </View>

              {/* Other Relevant Platform 2 */}
              <View style={styles.inputGroup}>
                <View style={styles.inputIconLabel}>
                  <Ionicons name="link-outline" size={16} color={colors.primary} />
                  <Text style={styles.inputLabelText}>Other Relevant Platform 2 (e.g. YouTube / Kaggle / Medium)</Text>
                </View>
                <TextInput
                  style={[styles.textInput, { marginBottom: 4 }]}
                  placeholder="Platform Name (e.g. YouTube, Kaggle, Medium)"
                  placeholderTextColor="#94A3B8"
                  value={other2Name}
                  onChangeText={setOther2Name}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="https://..."
                  placeholderTextColor="#94A3B8"
                  value={other2Url}
                  onChangeText={setOther2Url}
                  autoCapitalize="none"
                />
              </View>

              <TouchableOpacity style={styles.saveSocialBtn} onPress={handleSaveSocials} disabled={savingSocials}>
                <Text style={styles.saveSocialBtnText}>{savingSocials ? 'Saving...' : 'Save Profiles'}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.socialBadgesRow}>
              {/* LinkedIn */}
              <TouchableOpacity
                style={[styles.socialPill, !linkedin && styles.socialPillEmpty]}
                onPress={() => handleOpenLink(linkedin, 'https://linkedin.com/in/')}
                disabled={!linkedin}
                activeOpacity={0.7}
              >
                <Ionicons name="logo-linkedin" size={18} color="#0A66C2" />
                <Text style={styles.socialPillText} numberOfLines={1}>
                  {linkedin ? 'LinkedIn' : 'Not linked'}
                </Text>
              </TouchableOpacity>

              {/* GitHub */}
              <TouchableOpacity
                style={[styles.socialPill, !github && styles.socialPillEmpty]}
                onPress={() => handleOpenLink(github, 'https://github.com/')}
                disabled={!github}
                activeOpacity={0.7}
              >
                <Ionicons name="logo-github" size={18} color="#181717" />
                <Text style={styles.socialPillText} numberOfLines={1}>
                  {github ? 'GitHub' : 'Not linked'}
                </Text>
              </TouchableOpacity>

              {/* LeetCode */}
              <TouchableOpacity
                style={[styles.socialPill, !leetcode && styles.socialPillEmpty]}
                onPress={() => handleOpenLink(leetcode, 'https://leetcode.com/u/')}
                disabled={!leetcode}
                activeOpacity={0.7}
              >
                <Ionicons name="code-slash" size={18} color="#FFA116" />
                <Text style={styles.socialPillText} numberOfLines={1}>
                  {leetcode ? 'LeetCode' : 'Not linked'}
                </Text>
              </TouchableOpacity>

              {/* Instagram */}
              <TouchableOpacity
                style={[styles.socialPill, !instagram && styles.socialPillEmpty]}
                onPress={() => handleOpenLink(instagram, 'https://instagram.com/')}
                disabled={!instagram}
                activeOpacity={0.7}
              >
                <Ionicons name="logo-instagram" size={18} color="#E1306C" />
                <Text style={styles.socialPillText} numberOfLines={1}>
                  {instagram ? 'Instagram' : 'Not linked'}
                </Text>
              </TouchableOpacity>

              {/* Other Relevant 1 */}
              {other1Url ? (
                <TouchableOpacity
                  style={styles.socialPill}
                  onPress={() => handleOpenLink(other1Url, 'https://')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="globe-outline" size={18} color={colors.primary} />
                  <Text style={styles.socialPillText} numberOfLines={1}>
                    {other1Name || 'Portfolio'}
                  </Text>
                </TouchableOpacity>
              ) : null}

              {/* Other Relevant 2 */}
              {other2Url ? (
                <TouchableOpacity
                  style={styles.socialPill}
                  onPress={() => handleOpenLink(other2Url, 'https://')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="link-outline" size={18} color={colors.primary} />
                  <Text style={styles.socialPillText} numberOfLines={1}>
                    {other2Name || 'Custom Link'}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        </View>

        {/* Skills I Can Teach Section */}
        <SectionHeader
          title="Skills I Can Teach"
          actionText="+ Add"
          onAction={() => router.push({ pathname: '/add-skill-modal', params: { type: 'TEACH' } })}
        />
        <View style={styles.skillsContainer}>
          {teachSkills.length > 0 ? (
            teachSkills.map((item) => (
              <SkillChip
                key={item._id}
                name={item.skillId?.name || 'Skill'}
                proficiency={item.proficiency}
                type="TEACH"
                onPress={() => handleDeleteSkill(item._id, item.skillId?.name || 'this skill')}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>Add skills you can share to earn learning credits!</Text>
          )}

          {/* Add Teaching Skill Chip */}
          <TouchableOpacity
            style={styles.addSkillActionChip}
            onPress={() => router.push({ pathname: '/add-skill-modal', params: { type: 'TEACH' } })}
            activeOpacity={0.7}
          >
            <Ionicons name="add-circle" size={16} color={colors.primary} />
            <Text style={styles.addSkillActionChipText}>Add Teaching Skill</Text>
          </TouchableOpacity>
        </View>

        {/* Skills I Want to Learn Section (Seeking Mentors) */}
        <SectionHeader
          title="Skills I Want to Learn"
          actionText="+ Add"
          onAction={() => router.push({ pathname: '/add-skill-modal', params: { type: 'LEARN' } })}
        />
        <View style={styles.skillsContainer}>
          {learnSkills.length > 0 ? (
            learnSkills.map((item) => (
              <SkillChip
                key={item._id}
                name={item.skillId?.name || 'Skill'}
                type="LEARN"
                onPress={() => handleDeleteSkill(item._id, item.skillId?.name || 'this skill')}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>Add skills you want to learn from a campus mentor!</Text>
          )}

          {/* Add Learning Goal Chip */}
          <TouchableOpacity
            style={styles.addSkillActionChip}
            onPress={() => router.push({ pathname: '/add-skill-modal', params: { type: 'LEARN' } })}
            activeOpacity={0.7}
          >
            <Ionicons name="add-circle" size={16} color={colors.primary} />
            <Text style={styles.addSkillActionChipText}>Add Learning Goal</Text>
          </TouchableOpacity>
        </View>

        {/* Collaborative Study Goals Section (Study Buddies) */}
        <SectionHeader
          title="Collaborative Study Goals"
          actionText="+ Add Buddy Goal"
          onAction={() => router.push({ pathname: '/add-skill-modal', params: { type: 'CO_STUDY' } })}
        />
        <View style={styles.skillsContainer}>
          {coStudyGoals.length > 0 ? (
            coStudyGoals.map((item) => (
              <SkillChip
                key={item._id}
                name={item.skillId?.name || 'Skill'}
                type="CO_STUDY"
                onPress={() => handleDeleteSkill(item._id, item.skillId?.name || 'this goal')}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>Add topics you want to study collaboratively with campus study buddies!</Text>
          )}

          {/* Add Study Buddy Goal Chip */}
          <TouchableOpacity
            style={styles.addSkillActionChip}
            onPress={() => router.push({ pathname: '/add-skill-modal', params: { type: 'CO_STUDY' } })}
            activeOpacity={0.7}
          >
            <Ionicons name="add-circle" size={16} color={colors.primary} />
            <Text style={styles.addSkillActionChipText}>Add Study Buddy Goal</Text>
          </TouchableOpacity>
        </View>

        {/* Account & Logout */}
        <View style={styles.settingsSection}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={18} color={colors.error} />
            <Text style={styles.logoutText}>Log Out from Sahyog</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Name Modal */}
      <Modal
        visible={isEditingProfile}
        transparent
        animationType="fade"
        onRequestClose={() => setIsEditingProfile(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsEditingProfile(false)}
        >
          <TouchableOpacity
            style={styles.editModalContent}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>Edit Profile Name</Text>
                <Text style={styles.modalSubtitle}>Update your student display name</Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsEditingProfile(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Name Input */}
            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Full Name</Text>
              <TextInput
                style={styles.modalTextInput}
                placeholder="e.g. Harshit Kumar"
                value={nameInput}
                onChangeText={setNameInput}
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Locked College Information */}
            <View style={styles.lockedCollegeCard}>
              <View style={styles.lockedCollegeHeader}>
                <Ionicons name="school" size={15} color={colors.primary} />
                <Text style={styles.lockedCollegeLabel}>College Affiliation (Locked)</Text>
                <Ionicons name="lock-closed" size={12} color="#94A3B8" />
              </View>
              <Text style={styles.lockedCollegeValue}>
                {user?.college || 'Swaminarayan University, Gandhinagar'}
              </Text>
              <Text style={styles.lockedCollegeNotice}>
                College is verified during student registration and cannot be modified.
              </Text>
            </View>

            {/* Actions */}
            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsEditingProfile(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveProfileDetails}
                disabled={savingProfile}
                activeOpacity={0.8}
              >
                {savingProfile ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                    <Text style={styles.modalSaveText}>Save Name</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 10,
  },
  profileCollege: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  profileCampus: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 8,
    gap: 6,
  },
  editProfileBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  profileBio: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 10,
    paddingHorizontal: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  /* Gender Selection */
  genderSelectSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeaderTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  genderChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  genderChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  genderChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  genderChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  /* Social Media Card */
  socialCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginTop: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  socialCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  editActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  socialBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  socialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 6,
  },
  socialPillEmpty: {
    opacity: 0.5,
  },
  socialPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  socialEditForm: {
    marginTop: 4,
    gap: 10,
  },
  inputGroup: {
    gap: 4,
  },
  inputIconLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inputLabelText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.textPrimary,
  },
  saveSocialBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  saveSocialBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  /* Skills Container */
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textMuted,
    fontStyle: 'italic',
    paddingVertical: 6,
    width: '100%',
    marginBottom: 6,
  },
  addSkillActionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderWidth: 1.5,
    borderColor: '#FDBA74',
    borderStyle: 'dashed',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  addSkillActionChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  settingsSection: {
    marginTop: 28,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    gap: 8,
  },
  logoutText: {
    color: colors.error,
    fontWeight: '700',
    fontSize: 14,
  },
  /* Modal Styles for Editing Profile Details */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  editModalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalInputGroup: {
    marginBottom: 14,
  },
  modalInputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  modalTextInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  lockedCollegeCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  lockedCollegeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  lockedCollegeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  lockedCollegeValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 2,
  },
  lockedCollegeNotice: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
    lineHeight: 15,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  modalSaveBtn: {
    flex: 1.5,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
