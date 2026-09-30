import React from 'react';
import { Text, View, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { HistoryIcon } from '../ui/Icons';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface TopAppBarProps {
  title: string | React.ReactNode;
  /** Replaces the default HistoryIcon. Pass null to hide the left icon. */
  leftIcon?: React.ReactNode | null;
  rightAction?: React.ReactNode;
  containerClassName?: string;
  hideProfileShortcut?: boolean;
}

export function TopAppBar({
  title,
  leftIcon,
  rightAction,
  containerClassName,
  hideProfileShortcut = false,
}: TopAppBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, profile, favoriteEmpire, historicalAvatar } = useAuthStore();
  const { colors } = useTheme();
  const showDefaultIcon = leftIcon === undefined;

  // Retrieve avatar from Google OAuth metadata or saved user profile
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url;
  const hasCustomAvatar = !!avatarUrl && !avatarUrl.startsWith('historical:');

  return (
    <View
      style={{ paddingTop: insets.top, backgroundColor: colors.appbarBg }}
      className="bg-appbar-bg border-b border-appbar-border z-40"
    >
      <View className={containerClassName || "h-16 flex-row items-center justify-between px-4"}>
      <View className="flex-row items-center gap-3 flex-1 min-w-0">
        {showDefaultIcon && <HistoryIcon size={22} color={colors.primary} />}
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

      <View className="flex-row items-center gap-2 ml-2">
        {rightAction}
        {!hideProfileShortcut && (
          <TouchableOpacity
            onPress={() => router.push('/profile' as any)}
            activeOpacity={0.75}
            className="w-8 h-8 rounded-full items-center justify-center border ml-1 overflow-hidden"
            style={{
              borderColor: colors.primary,
              backgroundColor: 'rgba(0,0,0,0.3)',
            }}
          >
            {hasCustomAvatar ? (
              <Image
                source={{ uri: avatarUrl }}
                className="w-full h-full rounded-full"
                resizeMode="cover"
              />
            ) : (
              <MaterialIcons
                name={historicalAvatar.icon}
                size={16}
                color={colors.primary}
              />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  </View>
  );
}

