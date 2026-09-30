import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { EventItem } from '../../services/wikipedia';
import { ExhibitsIcon, MuseumIcon, PlayIcon } from '../ui/Icons';
import { typography } from '../../constants/typography';
import { SelectableAIText } from '../AIconn/SelectableAIText';
import { useTheme } from '../../context/ThemeContext';

interface EventCardProps {
  item: EventItem;
  categoryName?: string;
  onReadMore?: (item: EventItem) => void;
  onSearchVideo?: (item: EventItem) => void;
  onImagePress?: (url: string, title?: string | null) => void;
}

export const EventCard = React.memo(function EventCard({
  item,
  categoryName = 'Historical Event',
  onReadMore,
  onSearchVideo,
  onImagePress,
}: EventCardProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const description = item.extract || item.text;

  const normalizedImageUrl = React.useMemo(() => {
    if (!item.image) return null;
    let url = item.image.trim();
    if (url.startsWith('//')) {
      return `https:${url}`;
    }
    if (url.startsWith('http://')) {
      return url.replace('http://', 'https://');
    }
    return url;
  }, [item.image]);

  const handleSearchVideo = () => {
    if (onSearchVideo) {
      onSearchVideo(item);
    } else {
      const q = item.title ? `${item.title} ${item.year || ''}`.trim() : item.text?.slice(0, 50) || '';
      router.push({
        pathname: '/archive/videos',
        params: { q },
      });
    }
  };

  return (
    <Animated.View
      className="bg-surface-container-low rounded-lg border border-outline overflow-hidden mb-10"
      style={{ elevation: 8 }}
      entering={FadeInUp.duration(400)}
    >
      {/* Category badge */}
      <View className="px-4 pt-4 pb-3 border-b border-outline bg-badge-container-bg flex-row">
        <View className="px-2.5 py-1 rounded bg-surface-container-high border border-primary">
          <Text
            className="text-primary text-[10px] tracking-widest"
            style={typography.semiBold}
          >
            {categoryName.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Image */}
      {normalizedImageUrl ? (
        <TouchableOpacity
          onPress={() => onImagePress?.(normalizedImageUrl, item.title)}
          activeOpacity={0.9}
          className="h-48 sm:h-56 w-full relative bg-surface-container-lowest overflow-hidden group"
          accessibilityLabel={`View image for ${item.title || 'event'}`}
        >
          <Image
            source={{ uri: normalizedImageUrl }}
            style={{ width: '100%', height: '100%' }}
            className="w-full h-full"
            contentFit="cover"
            transition={250}
            cachePolicy="memory-disk"
          />
          <LinearGradient
            colors={['transparent', 'rgba(21, 21, 21, 0.4)', colors.surfaceContainerLow]}
            locations={[0, 0.6, 1]}
            className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none"
          />
          <View
            className="absolute bottom-3 left-4 flex-row items-center bg-surface-container-high px-3.5 py-2 rounded-full border border-surface-container-low-border gap-2"
            style={{ elevation: 4 }}
          >
            <ExhibitsIcon size={16} color={colors.primary} />
            <Text
              className="text-base text-primary tracking-wide"
              style={typography.semiBold}
            >
              {item.year}
            </Text>
          </View>

          {/* Quick zoom icon indicator */}
          <View className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 items-center justify-center border border-white/20 shadow-md">
            <MaterialIcons name="zoom-in" size={18} color="#ffffff" />
          </View>
        </TouchableOpacity>
      ) : (
        <View className="h-48 sm:h-56 w-full relative bg-surface-container-lowest overflow-hidden">
          <View className="w-full h-full bg-surface-container justify-center items-center">
            <MuseumIcon size={48} color={colors.outline} />
          </View>
          <LinearGradient
            colors={['transparent', 'rgba(21, 21, 21, 0.4)', colors.surfaceContainerLow]}
            locations={[0, 0.6, 1]}
            className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none"
          />
          <View
            className="absolute bottom-3 left-4 flex-row items-center bg-surface-container-high px-3.5 py-2 rounded-full border border-surface-container-low-border gap-2"
            style={{ elevation: 4 }}
          >
            <ExhibitsIcon size={16} color={colors.primary} />
            <Text
              className="text-base text-primary tracking-wide"
              style={typography.semiBold}
            >
              {item.year}
            </Text>
          </View>
        </View>
      )}

      {/* Body */}
      <View className="px-4 pt-2 pb-4">
        <Text
          className="text-4xl leading-[34px] text-on-surface mb-3"
          style={typography.serif}
        >
          {item.title || 'Historical Event'}
        </Text>

        <SelectableAIText
          content={description}
          className="text-base leading-6 text-on-surface-variant"
          style={typography.regular}
          numberOfLines={isExpanded ? undefined : 3}
        >
          {description}
        </SelectableAIText>
        {description.length > 100 && (
          <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
            <Text
              className="text-sm text-primary mt-2"
              style={typography.medium}
            >
              {isExpanded ? 'Show Less' : '...Read More'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Actions */}
      <View className="border-t border-outline flex-row p-[16px] gap-[12px]">
        <TouchableOpacity
          className="flex-1 flex-row justify-center items-center bg-primary px-[16px] py-[10px] rounded-[8px] gap-[6px]"
          onPress={handleSearchVideo}
        >
          <PlayIcon size={20} color={colors.onPrimary} />
          <Text
            className="text-on-primary text-[14px]"
            style={typography.semiBold}
          >
            Search Video
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 justify-center items-center px-[16px] py-[10px] rounded-[8px] border border-outline"
          onPress={() => onReadMore && onReadMore(item)}
        >
          <Text
            className="text-on-surface text-[14px]"
            style={typography.medium}
          >
            Read More
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
});
