import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { typography } from '../../constants/typography';
import { ExhibitCategory } from '../../types/vault';

interface CategoryFilterBarProps {
  activeCategory: ExhibitCategory;
  onSelectCategory: (category: ExhibitCategory) => void;
}

const CATEGORIES: Array<{
  id: ExhibitCategory;
  label: string;
  icon: string;
}> = [
  { id: 'all', label: 'All', icon: '📁' },
  { id: 'reels', label: 'Reels', icon: '🎬' },
  { id: 'videos', label: 'Videos', icon: '🎥' },
  { id: 'paintings', label: 'Paintings', icon: '🎨' },
];

export const CategoryFilterBar = React.memo(function CategoryFilterBar({
  activeCategory,
  onSelectCategory,
}: CategoryFilterBarProps) {
  return (
    <View className="flex-row gap-2">
      {CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat.id;

        return (
          <TouchableOpacity
            key={cat.id}
            onPress={() => onSelectCategory(cat.id)}
            activeOpacity={0.8}
            className={`flex-1 flex-col items-center justify-center py-2.5 px-1 rounded-xl border relative ${
              isActive
                ? 'bg-primary-container border-primary shadow-md'
                : 'bg-surface-container border-outline/30 hover:border-primary/50'
            }`}
          >
            {isActive && (
              <View className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-primary" />
            )}
            <Text className="text-base mb-0.5">{cat.icon}</Text>
            <Text
              className={`text-[11px] tracking-wide ${
                isActive ? 'text-on-primary-container font-bold' : 'text-on-surface-variant font-medium'
              }`}
              style={typography.medium}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
});
