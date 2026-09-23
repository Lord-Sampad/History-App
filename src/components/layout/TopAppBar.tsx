import React from 'react';
import { Text, View } from 'react-native';
import { HistoryIcon } from '../ui/Icons';
import { typography } from '../../constants/typography';

interface TopAppBarProps {
  title: string | React.ReactNode;
  /** Replaces the default HistoryIcon. Pass null to hide the left icon. */
  leftIcon?: React.ReactNode | null;
  rightAction?: React.ReactNode;
  containerClassName?: string;
}

export function TopAppBar({ title, leftIcon, rightAction, containerClassName }: TopAppBarProps) {
  const showDefaultIcon = leftIcon === undefined;

  return (
    <View className={containerClassName || "h-16 flex-row items-center justify-between px-4 bg-surface-container-low border-b border-outline z-40"}>
      <View className="flex-row items-center gap-3 flex-1 min-w-0">
        {showDefaultIcon && (
          <View className="w-8 h-8 rounded-xl bg-amber-500/12 border border-amber-500/30 items-center justify-center shadow-sm">
            <HistoryIcon size={18} color="#f59e0b" secondaryColor="#fbbf24" />
          </View>
        )}
        {leftIcon !== undefined && leftIcon !== null && leftIcon}
        <View className="flex-shrink flex-col justify-center">
          {typeof title === 'string' ? (
            <Text
              className="text-base text-on-surface tracking-widest flex-shrink"
              style={typography.serif}
              numberOfLines={1}
            >
              {title}
            </Text>
          ) : (
            title
          )}
        </View>
      </View>
      {rightAction && (
        <View className="flex-row items-center gap-2 ml-2">
          {rightAction}
        </View>
      )}
    </View>
  );
}
