import React from 'react';
import { View, Text, StyleSheet, Image, ViewStyle, ImageStyle } from 'react-native';
import { colors } from '@/constants/theme';

// Props for student avatar: name, photo url, or gender for animated cartoon avatar
interface ProfileAvatarProps {
  name?: string;
  imageUrl?: string;
  gender?: 'male' | 'female' | 'other' | 'unspecified' | string;
  size?: number;
  style?: ViewStyle | ImageStyle;
}

// ProfileAvatar: Displays cartoon boy/girl avatar according to student gender, custom photo, or initials
export default function ProfileAvatar({ name = '', imageUrl, gender, size = 44, style }: ProfileAvatarProps) {
  // 1. Direct custom uploaded profile photo
  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, style as ImageStyle]}
      />
    );
  }

  // 2. Animated 3D cartoon boy avatar
  if (gender === 'male') {
    return (
      <Image
        source={require('@/assets/images/avatar-boy.png')}
        style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, style as ImageStyle]}
      />
    );
  }

  // 3. Animated 3D cartoon girl avatar
  if (gender === 'female') {
    return (
      <Image
        source={require('@/assets/images/avatar-girl.png')}
        style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, style as ImageStyle]}
      />
    );
  }

  // 4. Fallback circle with student initials
  const getInitials = (n: string) => {
    if (!n) return 'S';
    const parts = n.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  };

  return (
    <View
      style={[
        styles.avatarFallback,
        { width: size, height: size, borderRadius: size / 2 },
        style as ViewStyle,
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>
        {getInitials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: '#E5E7EB',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  avatarFallback: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});
