import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';

interface SahyogLogoProps {
  size?: number;
  showText?: boolean;
  textSize?: number;
}

// Brand Logo Component: Displays the official Sahyog handshake/lamp emblem
export default function SahyogLogo({ size = 32, showText = false, textSize = 22 }: SahyogLogoProps) {
  return (
    <View style={styles.container}>
      <Image
        source={require('@/assets/images/sahyog-logo.png')}
        style={{ width: size, height: size, borderRadius: size * 0.25 }}
        resizeMode="contain"
      />
      {showText && <Text style={[styles.brandText, { fontSize: textSize }]}>Sahyog</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandText: {
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.6,
  },
});
