import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from '@/components/PrimaryButton';
import InputField from '@/components/InputField';
import KnowledgeSparkle from '@/components/svg/KnowledgeSparkle';
import PeerExchangeArt from '@/components/svg/PeerExchangeArt';
import { register, saveToken } from '@/utils/api';
import { colors } from '@/constants/theme';

// RegisterScreen: Frosted glassmorphic student onboarding screen granting 5 initial credits
export default function RegisterScreen() {
  const router = useRouter();

  // Student registration states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState('Swaminarayan University, Gandhinagar');
  const [campus, setCampus] = useState('Main Campus, Saij');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);

  // Submits registration payload to the backend
  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Required Fields', 'Please fill in your full name, college email, and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        college,
        campus,
        bio: bio.trim() || 'Eager to exchange skills and learn with fellow campus students!',
      });

      if (res.data?.success && res.data?.token) {
        await saveToken(res.data.token);
        Alert.alert(
          'Welcome to Sahyog!',
          'Your account has been created with 5 initial learning credits!',
          [{ text: 'Get Started', onPress: () => router.replace('/' as any) }]
        );
      } else {
        router.replace('/login');
      }
    } catch (e: any) {
      Alert.alert('Registration Error', e.response?.data?.message || 'Failed to create student account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Ambient background glows for the frosted glass depth */}
      <View style={styles.glowTopRight} />
      <View style={styles.glowBottomLeft} />
      <View style={styles.glowCenterAccent} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          
          {/* Top navigation row: Glass back button & Brand logo */}
          <View style={styles.topNav}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={20} color="#0F172A" />
            </TouchableOpacity>

            <View style={styles.brandBadge}>
              <Image
                source={require('@/assets/images/sahyog-logo.png')}
                style={styles.brandLogo}
                resizeMode="contain"
              />
              <Text style={styles.brandTitle}>Sahyog</Text>
            </View>
            <KnowledgeSparkle size={24} color1="#EA580C" color2="#F59E0B" />
          </View>

          {/* Welcome Bonus Card with SVG Peer Art */}
          <View style={styles.bonusBanner}>
            <View style={styles.bonusContent}>
              <View style={styles.bonusIconBox}>
                <Ionicons name="gift" size={22} color="#EA580C" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bonusTitle}>Join & Get 5 Credits Free</Text>
                <Text style={styles.bonusSubtitle}>Teach 1 hour = Earn 1 credit. Spend credits to learn any skill!</Text>
              </View>
            </View>
            <View style={styles.bannerArt}>
              <PeerExchangeArt width={100} height={28} />
            </View>
          </View>

          {/* Glassmorphic Form Card: Frosted container with high-contrast borders */}
          <View style={styles.glassCard}>
            <Text style={styles.formTitle}>Create Student Account</Text>
            <Text style={styles.formSubtitle}>Connect with peers at Swaminarayan University</Text>

            <InputField
              label="Full Name *"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChangeText={setName}
            />

            <InputField
              label="College Email *"
              placeholder="e.g. rahul@sahyog.edu"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            <InputField
              label="Password *"
              placeholder="At least 6 characters"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <InputField
              label="College"
              value={college}
              onChangeText={setCollege}
            />

            <InputField
              label="Campus / Location"
              value={campus}
              onChangeText={setCampus}
            />

            <InputField
              label="Short Bio"
              placeholder="What subjects or skills do you love sharing?"
              multiline
              numberOfLines={2}
              value={bio}
              onChangeText={setBio}
            />

            <PrimaryButton
              title="Join Sahyog Community"
              onPress={handleRegister}
              loading={loading}
              style={{ marginTop: 12 }}
            />

            <View style={styles.footerLink}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/login')}>
                <Text style={styles.linkText}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 36,
  },
  /* Ambient glowing spheres for depth */
  glowTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#FED7AA',
    opacity: 0.65,
  },
  glowBottomLeft: {
    position: 'absolute',
    bottom: -60,
    left: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#DDD6FE',
    opacity: 0.6,
  },
  glowCenterAccent: {
    position: 'absolute',
    top: '35%',
    left: '20%',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: '#FEE2E2',
    opacity: 0.45,
  },
  /* Top Navigation */
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  brandLogo: {
    width: 26,
    height: 26,
    borderRadius: 6,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  /* Bonus Welcome Banner */
  bonusBanner: {
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(253, 186, 116, 0.6)',
    marginBottom: 18,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  bonusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bonusIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  bonusTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  bonusSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  bannerArt: {
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  /* Glass Card */
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.86)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  formSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 16,
  },
  footerLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  footerText: {
    color: '#64748B',
    fontSize: 14,
  },
  linkText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
});
