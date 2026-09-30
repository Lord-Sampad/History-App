import React from 'react';
import { Text, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface SectionHeaderProps {
  label: string;
}

/**
 * Section label + full-width horizontal divider.
 * Extracted from the repeated "NOTABLE BIRTHS / DEATHS" pattern in index.tsx.
 */
export const SectionHeader = React.memo(function SectionHeader({ label }: SectionHeaderProps) {
  const { colors } = useTheme();

  return (
    <View className="flex-row items-center mb-4 gap-3">
      <Text
        className="text-xs text-on-surface-variant tracking-widest"
        style={typography.medium}
      >
        {label}
      </Text>
      <View className="flex-1 h-px" style={{ backgroundColor: colors.surfaceContainerLowBorder }} />
    </View>
  );
});
