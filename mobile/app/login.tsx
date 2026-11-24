import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from '@/components/PrimaryButton';
import InputField from '@/components/InputField';
import KnowledgeSparkle from '@/components/svg/KnowledgeSparkle';
import PeerExchangeArt from '@/components/svg/PeerExchangeArt';
import { login, saveToken } from '@/utils/api';
import { colors } from '@/constants/theme';

const { width } = Dimensions.get('window');

// LoginScreen: Frosted glassmorphism card with 3D animated peer-study illustration
export default function LoginScreen() {
  const router = useRouter();

  // Student credentials & loading state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Authenticate student via backend API and store JWT
  const performLogin = async (loginEmail: string, loginPass: string) => {
    if (!loginEmail || !loginPass) {
      Alert.alert('Required Fields', 'Please enter your college email and password');
      return;
    }
    setLoading(true);
    try {
      const response = await login({ email: loginEmail.trim(), password: loginPass });
      const token = response.data?.token;
      if (token) {
        await saveToken(token);
        router.replace('/' as any);
      } else {
        Alert.alert('Login failed', 'No access token returned from server.');
      }
    } catch (e: any) {
      Alert.alert('Login error', e.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Login for presentation/viva testing
  const handleQuickLogin = async () => {
    await performLogin('harshit@sahyog.edu', 'password123');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Ambient background glows that create the frosted glass depth */}
      <View style={styles.glowTopRight} />
      <View style={styles.glowBottomLeft} />
      <View style={styles.glowCenterAccent} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          
          {/* Top Brand Header with Official Sahyog Logo */}
          <View style={styles.headerRow}>
            <Image
              source={require('@/assets/images/sahyog-logo.png')}
              style={styles.brandLogo}
              resizeMode="contain"
            />
            <View>
              <Text style={styles.brandTitle}>Sahyog</Text>
              <Text style={styles.brandSubtitle}>Swaminarayan University Hub</Text>
            </View>
          </View>

          {/* Hero Illustration: Animated 3D college students studying together */}
          <View style={styles.heroSection}>
            <View style={styles.heroImageWrapper}>
              <Image
                source={require('@/assets/images/students-study.png')}
                style={styles.heroImage}
                resizeMode="cover"
              />
              <View style={styles.sparkleTopLeft}>
                <KnowledgeSparkle size={26} color1="#EA580C" color2="#F59E0B" />
              </View>
              <View style={styles.sparkleBottomRight}>
                <KnowledgeSparkle size={22} color1="#3B82F6" color2="#60A5FA" />
              </View>
            </View>
            <View style={styles.svgArtBadge}>
              <PeerExchangeArt width={110} height={34} />
            </View>
          </View>

          {/* Glassmorphic Card Container: Semi-transparent frosted backdrop with high-contrast borders */}
          <View style={styles.glassCard}>
            <Text style={styles.cardTitle}>Welcome back</Text>
            <Text style={styles.cardSubtitle}>Learn together. Grow together on campus.</Text>

            <InputField
              label="College Email"
              placeholder="e.g. harshit@sahyog.edu"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            <InputField
              label="Password"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <PrimaryButton
              title="Sign In"
              onPress={() => performLogin(email, password)}
              loading={loading}
              style={{ marginTop: 10 }}
            />

            {/* Quick Demo Login Pill for quick viva evaluation */}
            <TouchableOpacity style={styles.quickLoginBtn} onPress={handleQuickLogin} activeOpacity={0.8}>
              <Ionicons name="flash" size={16} color={colors.primaryDark} />
              <Text style={styles.quickLoginText}>Quick Demo Login (Student Profile)</Text>
            </TouchableOpacity>

            <View style={styles.footerLink}>
              <Text style={styles.footerText}>New to Sahyog? </Text>
              <TouchableOpacity onPress={() => router.push('/register')}>
                <Text style={styles.linkText}>Register here</Text>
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
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28,
  },
  /* Ambient glowing spheres for glass effect */
  glowTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FED7AA', // Warm amber glow
    opacity: 0.7,
  },
  glowBottomLeft: {
    position: 'absolute',
    bottom: -60,
    left: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#DDD6FE', // Lavender soft glow
    opacity: 0.65,
  },
  glowCenterAccent: {
    position: 'absolute',
    top: '38%',
    left: '25%',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#FEE2E2', // Peach accent
    opacity: 0.5,
  },
  /* Top brand row */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  brandLogo: {
    width: 44,
    height: 44,
    borderRadius: 12,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  /* Hero 3D students study illustration */
  heroSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  heroImageWrapper: {
    width: '100%',
    height: 170,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 4,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  sparkleTopLeft: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  sparkleBottomRight: {
    position: 'absolute',
    bottom: 8,
    right: 8,
  },
  svgArtBadge: {
    marginTop: -16,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(253, 186, 116, 0.5)',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  /* Glassmorphism Card: Frosted blur-like container */
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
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
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 16,
  },
  quickLoginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 10,
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FED7AA',
    gap: 6,
  },
  quickLoginText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#C2410C',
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
