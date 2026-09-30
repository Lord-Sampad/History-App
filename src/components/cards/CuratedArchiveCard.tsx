import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

export interface CuratedArchiveCardProps {
  coverImage?: string | null;
  fallbackIcon?: keyof typeof MaterialIcons.glyphMap;
  badgeIcon: keyof typeof MaterialIcons.glyphMap;
  badgeText: string;
  badgeHighlight?: boolean;
  countText: string;
  topActionIcon?: keyof typeof MaterialIcons.glyphMap;
  topActionLabel?: string;
  onTopActionPress?: (e: any) => void;
  categoryLabel: string;
  title: string;
  subtitle?: string | null;
  bottomAction?: React.ReactNode;
  onPress: () => void;
}

export const CuratedArchiveCard = React.memo(function CuratedArchiveCard({
  coverImage,
  fallbackIcon = 'museum',
  badgeIcon,
  badgeText,
  badgeHighlight = false,
  countText,
  topActionIcon,
  topActionLabel,
  onTopActionPress,
  categoryLabel,
  title,
  subtitle,
  bottomAction,
  onPress,
}: CuratedArchiveCardProps) {
  const { colors } = useTheme();
  const normalizedCoverImage = React.useMemo(() => {
    if (!coverImage) return null;
    let url = coverImage.trim();
    if (url.startsWith('//')) return `https:${url}`;
    if (url.startsWith('http://')) return url.replace('http://', 'https://');
    return url;
  }, [coverImage]);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.88}
      className="group rounded-2xl overflow-hidden border border-outline/30 bg-surface-container-low shadow-xl mb-4"
    >
      <View className="relative h-44 w-full overflow-hidden bg-surface-container-high">
        {normalizedCoverImage ? (
          <Image
            source={{ uri: normalizedCoverImage }}
            style={{ width: '100%', height: '100%' }}
            className="w-full h-full"
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        ) : (
          <View className="w-full h-full items-center justify-center bg-surface-container">
            <MaterialIcons name={fallbackIcon} size={40} color={colors.primary} />
          </View>
        )}

        {/* Gradient overlay from bottom */}
        <LinearGradient
          colors={['transparent', 'rgba(10,10,12,0.65)', 'rgba(8,8,10,0.95)']}
          locations={[0.2, 0.65, 0.95]}
          className="absolute inset-0"
        />

        {/* Top Badges */}
        <View className="absolute top-3 left-3 flex-row items-center gap-2 z-10">
          <View
            className={`px-2.5 py-1 rounded-full flex-row items-center gap-1.5 shadow-md border ${badgeHighlight
              ? 'border-primary/60'
              : 'border-primary/40'
              }`}
            style={{
              backgroundColor: badgeHighlight ? 'rgba(212, 175, 55, 0.25)' : 'rgba(18, 18, 22, 0.92)',
            }}
          >
            <MaterialIcons name={badgeIcon} size={12} color={colors.primary} />
            <Text className="text-[10px] font-semibold text-primary uppercase tracking-wider">
              {badgeText}
            </Text>
          </View>

          <View
            className="px-2.5 py-1 rounded-full border border-outline/40 shadow-md"
            style={{ backgroundColor: 'rgba(18, 18, 22, 0.92)' }}
          >
            <Text className="text-[10px] text-on-surface font-medium">
              {countText}
            </Text>
          </View>
        </View>

        {/* Top Right Action Button */}
        {topActionIcon && onTopActionPress && (
          <TouchableOpacity
            onPress={onTopActionPress}
            activeOpacity={0.7}
            className="absolute top-3 right-3 w-8 h-8 rounded-full border border-outline/40 items-center justify-center shadow-md z-10 active:opacity-70"
            style={{ backgroundColor: 'rgba(18, 18, 22, 0.92)' }}
            accessibilityLabel={topActionLabel}
          >
            <MaterialIcons name={topActionIcon} size={15} color={colors.primary} />
          </TouchableOpacity>
        )}

        {/* Bottom Details */}
        <View className="absolute bottom-3 left-3 right-3 flex-row items-end justify-between z-10">
          <View
            className="flex-1 pr-3 rounded-xl p-2.5 -ml-1 shadow-lg" >
            <Text className="text-primary text-[10px] uppercase tracking-wider font-semibold mb-0.5">
              {categoryLabel}
            </Text>
            <Text
              className="text-lg font-bold text-on-surface leading-tight drop-shadow-sm"
              style={typography.serif}
              numberOfLines={1}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text className="text-on-surface-variant text-xs mt-0.5" numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          <View className="ml-2">
            {bottomAction}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
});
