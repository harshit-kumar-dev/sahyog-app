import React from 'react';
import { View, type ViewProps } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type ThemedViewProps = ViewProps;

// Container view that dynamically applies background color based on theme
export function ThemedView({ style, ...otherProps }: ThemedViewProps) {
  const scheme = useColorScheme() ?? 'light';
  const backgroundColor = Colors[scheme].background;

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
