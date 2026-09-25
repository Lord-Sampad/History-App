import React from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { TopAppBar } from '../components/layout/TopAppBar';
import { typography } from '../constants/typography';

export default function Saved() {
  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar title="SAVED MANUSCRIPTS" />
      <View className="flex-1 items-center justify-center p-6">
        <View className="w-16 h-16 rounded-full bg-surface-container items-center justify-center border border-outline mb-4">
          <MaterialIcons name="bookmark-border" size={32} color="var(--color-primary)" />
        </View>
        <Text className="text-on-surface text-lg font-semibold" style={typography.serif}>
          Saved Manuscripts
        </Text>
        <Text className="text-on-surface-variant text-sm mt-2 text-center max-w-xs leading-relaxed">
          Your personal library of bookmarked codices, scrolls, and exhibits will appear here.
        </Text>
      </View>
    </View>
  );
}
