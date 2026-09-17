import React from 'react';
import { Text, View } from 'react-native';
import { HistoryIcon } from './Icons';
import { typography } from '../constants/typography';

interface TopAppBarProps {
  title: string;
  /** Replaces the default HistoryIcon. Pass null to hide the left icon. */
  leftIcon?: React.ReactNode | null;
  rightAction?: React.ReactNode;
}

export function TopAppBar({ title, leftIcon, rightAction }: TopAppBarProps) {
  const showDefaultIcon = leftIcon === undefined;

  return (
    <View className="h-16 flex-row items-center justify-between px-4 bg-surface-container-low border-b border-outline">
      <View className="flex-row items-center gap-3 flex-1 min-w-0">
        {showDefaultIcon && <HistoryIcon size={22} color="var(--color-primary)" />}
        {leftIcon !== undefined && leftIcon !== null && leftIcon}
        <Text
          className="text-base text-on-surface tracking-widest flex-shrink"
          style={typography.serif}
          numberOfLines={1}
        >
          {title}
        </Text>
      </View>
      {rightAction && (
        <View className="flex-row items-center gap-2 ml-2">
          {rightAction}
        </View>
      )}
    </View>
  );
}
