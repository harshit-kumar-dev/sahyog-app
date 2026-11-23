import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '@/constants/theme';

// SkillChip props: skill name, proficiency level (e.g. Beginner, Advanced), and selection state
interface SkillChipProps {
  name: string;
  proficiency?: string;
  type?: 'TEACH' | 'LEARN' | 'CO_STUDY' | string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

// SkillChip: Visual badge representing a skill taught, learned, or studied collaboratively
export default function SkillChip({
  name,
  proficiency,
  type,
  selected = false,
  onPress,
  style,
}: SkillChipProps) {
  const isTeach = type === 'TEACH';
  const isCoStudy = type === 'CO_STUDY';

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        selected && styles.chipSelected,
        isTeach && styles.chipTeach,
        type === 'LEARN' && styles.chipLearn,
        isCoStudy && styles.chipCoStudy,
        style,
      ]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.text,
          selected && styles.textSelected,
          isTeach && styles.textTeach,
          isCoStudy && styles.textCoStudy,
        ]}
      >
        {name}
        {proficiency ? ` • ${proficiency}` : ''}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignSelf: 'flex-start',
    marginRight: 8,
    marginBottom: 8,
  },
  chipTeach: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryTint,
  },
  chipLearn: {
    backgroundColor: '#F3E8FF',
    borderColor: '#E9D5FF',
  },
  chipCoStudy: {
    backgroundColor: '#EEF2FF',
    borderColor: '#C7D2FE',
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  textTeach: {
    color: colors.primaryDark,
  },
  textCoStudy: {
    color: '#3730A3',
  },
  textSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
