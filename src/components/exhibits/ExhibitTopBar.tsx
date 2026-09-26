import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface ExhibitTopBarProps {
  onCreateVaultPress: () => void;
}

export const ExhibitTopBar = React.memo(function ExhibitTopBar({
  onCreateVaultPress,
}: ExhibitTopBarProps) {
  const { colors } = useTheme();

  return (
    <View
      className="flex-row justify-between items-center w-full px-4 h-16 border-b border-outline/30 z-30"
      style={{ backgroundColor: colors.background }}
    >
      <View className="w-9 h-9 items-center justify-center rounded-lg bg-surface-container border border-outline/40">
        <MaterialIcons name="museum" size={20} color="var(--color-primary)" />
      </View>

      <View className="items-center">
        <Text
          className="text-[10px] uppercase tracking-[0.2em] font-semibold text-primary"
          style={typography.semiBold}
        >
          The Nocturne Archives
        </Text>
        <Text
          className="text-lg font-bold text-on-surface tracking-wide"
          style={typography.serif}
        >
          Exhibits & Vaults
        </Text>
      </View>

      <TouchableOpacity
        onPress={onCreateVaultPress}
        className="w-9 h-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/40 active:opacity-70"
        accessibilityLabel="Create Vault"
      >
        <MaterialIcons name="add" size={20} color="var(--color-primary)" />
      </TouchableOpacity>
    </View>
  );
});
