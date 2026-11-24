import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import PrimaryButton from '@/components/PrimaryButton';
import SecondaryButton from '@/components/SecondaryButton';
import KnowledgeSparkle from '@/components/svg/KnowledgeSparkle';

// OnboardingScreen: Introductory screen highlighting time-banking & peer learning benefits
export default function OnboardingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Brand Logo & Sparkle */}
        <View style={styles.logoRow}>
          <Image
            source={require('@/assets/images/sahyog-logo.png')}
            style={styles.logoImg}
            resizeMode="contain"
          />
          <KnowledgeSparkle size={28} />
        </View>

        <Text style={styles.title}>Learn together.{'\n'}Grow together.</Text>

        <Text style={styles.body}>
          Sahyog connects college students to share knowledge without paying money.
          Teach React Native or C++ for an hour, earn a credit, and spend it to learn UI/UX or public speaking!
        </Text>

        {/* Core Value Pillars */}
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <Ionicons name="school" size={20} color={colors.primary} />
            <Text style={styles.featureText}>Share what you know with fellow peers</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="wallet" size={20} color={colors.primary} />
            <Text style={styles.featureText}>Earn internal credits for every hour taught</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="compass" size={20} color={colors.primary} />
            <Text style={styles.featureText}>Discover mentors and workshops across campus</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <PrimaryButton title="Get Started" onPress={() => router.push('/register')} />
          <SecondaryButton
            title="I already have an account"
            onPress={() => router.push('/login')}
            style={{ marginTop: 12 }}
          />
        </View>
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
    padding: 24,
    justifyContent: 'space-between',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
  },
  logoImg: {
    width: 64,
    height: 64,
    borderRadius: 18,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 38,
    marginTop: 16,
  },
  body: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    marginTop: 8,
  },
  featuresList: {
    marginVertical: 20,
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  actions: {
    marginBottom: 20,
  },
});
