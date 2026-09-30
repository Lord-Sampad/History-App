import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface CreateVaultTriggerCardProps {
  onPress: () => void;
}

export const CreateVaultTriggerCard = React.memo(function CreateVaultTriggerCard({
  onPress,
}: CreateVaultTriggerCardProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className="p-3.5 rounded-xl bg-surface-container-low border border-dashed border-primary/50 hover:border-primary transition-all flex-row items-center justify-between shadow-sm"
    >
      <View className="flex-row items-center gap-3 flex-1 pr-2">
        <View className="w-12 h-12 rounded-xl bg-surface-container-high border border-outline/40 items-center justify-center">
          <MaterialIcons name="add-photo-alternate" size={24} color={colors.primary} />
        </View>

        <View className="flex-1">
          <Text
            className="text-sm font-bold text-on-surface leading-tight"
            style={typography.semiBold}
          >
            + New Custom Vault
          </Text>
          <Text className="text-on-surface-subtle text-xs mt-0.5" numberOfLines={1}>
            Set custom title & upload cover artwork
          </Text>
        </View>
      </View>

      <View className="px-2.5 py-1 rounded-lg bg-surface-container border border-outline/40">
        <Text className="text-[11px] font-semibold text-primary">
          Create Vault
        </Text>
      </View>
    </TouchableOpacity>
  );
});
