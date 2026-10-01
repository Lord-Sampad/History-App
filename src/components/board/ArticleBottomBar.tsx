import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ArticleBottomBarProps {
  onBookmarkToggle?: (saved: boolean) => void;
  isInitiallyBookmarked?: boolean;
}

export function ArticleBottomBar({
  onBookmarkToggle,
  isInitiallyBookmarked = false,
}: ArticleBottomBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [bookmarked, setBookmarked] = useState(isInitiallyBookmarked);

  const handleToggleBookmark = () => {
    const next = !bookmarked;
    setBookmarked(next);
    onBookmarkToggle?.(next);
  };

  const handleOpenMap = () => {
    router.push('/archive/map' as any);
  };

  return (
    <View
      className="absolute bottom-0 left-0 right-0 z-40 border-t border-outline/30 px-4 pt-3"
      style={{
        backgroundColor: colors.background,
        paddingBottom: Math.max(insets.bottom, 12),
        elevation: 12,
      }}
    >
      <View className="max-w-md mx-auto flex-row items-center gap-3">
        {/* Dominant Primary Action: Jump to Interactive Map */}
        <TouchableOpacity
          onPress={handleOpenMap}
          activeOpacity={0.85}
          className="flex-1 h-12 rounded-xl bg-primary-container items-center justify-center flex-row gap-2 shadow-lg"
          style={{ elevation: 4 }}
        >
          <MaterialIcons name="explore" size={20} color={colors.onPrimaryContainer} />
          <Text
            className="text-sm font-bold text-on-primary-container tracking-wide"
            style={typography.medium}
          >
            Jump to Interactive Map
          </Text>
        </TouchableOpacity>

        {/* Integrated Contextual Action: Bookmark to Archive FAB */}
        <TouchableOpacity
          onPress={handleToggleBookmark}
          activeOpacity={0.85}
          className={`w-12 h-12 rounded-xl items-center justify-center border shadow-md ${
            bookmarked
              ? 'bg-primary-container border-primary'
              : 'bg-surface-container border-primary/30'
          }`}
          style={{ elevation: 4 }}
        >
          <MaterialIcons
            name={bookmarked ? 'bookmark' : 'bookmark-border'}
            size={22}
            color={bookmarked ? colors.onPrimaryContainer : colors.primary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}
