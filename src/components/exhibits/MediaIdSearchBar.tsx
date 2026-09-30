import React from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ExhibitCategory } from '../../types/vault';
import { useTheme } from '../../context/ThemeContext';

interface MediaIdSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  activeCategory: ExhibitCategory;
}

export const MediaIdSearchBar = React.memo(function MediaIdSearchBar({
  value,
  onChangeText,
  activeCategory,
}: MediaIdSearchBarProps) {
  const { colors } = useTheme();

  return (
    <View className="relative flex-row items-center w-full">
      <View className="absolute left-3 z-10 pointer-events-none">
        <MaterialIcons name="search" size={20} color={colors.primary} />
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search by Image / Relic ID (e.g. RELIC-8041)..."
        placeholderTextColor={colors.onSurfaceSubtle}
        className="w-full h-12 bg-surface-container-low border border-outline/40 rounded-xl pl-10 pr-24 text-xs text-on-surface shadow-sm outline-none"
        autoCapitalize="characters"
        autoCorrect={false}
      />

      <View className="absolute right-2.5 flex-row items-center gap-1.5">
        {value.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeText('')}
            className="w-6 h-6 rounded-full bg-surface-container-high items-center justify-center"
          >
            <MaterialIcons name="close" size={14} color={colors.onSurfaceVariant} />
          </TouchableOpacity>
        )}

        <View className="px-2 py-0.5 rounded-md bg-primary/20 border border-primary/30">
          <Text className="text-[10px] font-semibold text-primary uppercase">
            {activeCategory === 'paintings' ? 'PICTURE' : activeCategory}
          </Text>
        </View>
      </View>
    </View>
  );
});
