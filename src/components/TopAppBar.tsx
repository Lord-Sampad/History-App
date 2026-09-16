import React from 'react';
import { Text, View } from 'react-native';
import { HistoryIcon } from './Icons';

interface TopAppBarProps {
  title: string;
  rightAction?: React.ReactNode;
}

export function TopAppBar({ title, rightAction }: TopAppBarProps) {
  return (
    <View className="h-16 flex-row items-center justify-between px-4 bg-surface-container-low border-b border-outline">
      <View className="flex-row items-center gap-3">
        <HistoryIcon size={24} color="var(--color-primary)" />
        <Text
          className="text-lg text-on-surface tracking-widest"
          style={{ fontFamily: 'PlayfairDisplay_600SemiBold' }}
        >
          {title}
        </Text>
      </View>
      <View className="flex-row items-center gap-2">
        {rightAction}
      </View>
    </View>
  );
}
