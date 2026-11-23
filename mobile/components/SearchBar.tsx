import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

// SearchBar props: text value, onChange callback, submit handler and clear icon
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
  onSubmitEditing?: () => void;
  style?: ViewStyle;
}

// SearchBar: User input box for searching skills, mentors and workshops
export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'What do you want to learn?',
  onClear,
  onSubmitEditing,
  style,
}: SearchBarProps) {
  return (
    <View style={[styles.container, style]}>
      {/* Search icon button */}
      <TouchableOpacity onPress={onSubmitEditing} activeOpacity={0.7}>
        <Ionicons name="search" size={18} color={colors.primary} style={styles.icon} />
      </TouchableOpacity>
      {/* Text input */}
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={onSubmitEditing}
      />
      {/* Clear 'X' button shown when user has typed something */}
      {value ? (
        <TouchableOpacity onPress={onClear || (() => onChangeText(''))}>
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 48,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
  },
});
