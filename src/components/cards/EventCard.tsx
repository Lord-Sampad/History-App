import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { EventItem } from '../../services/wikipedia';
import { ExhibitsIcon, MuseumIcon, PlayIcon } from '../ui/Icons';
import { typography } from '../../constants/typography';
import { SelectableAIText } from '../AIconn/SelectableAIText';

interface EventCardProps {
  item: EventItem;
  categoryName?: string;
  onReadMore?: (item: EventItem) => void;
  onSearchVideo?: (item: EventItem) => void;
}

export const EventCard = React.memo(function EventCard({
  item,
  categoryName = 'Historical Event',
  onReadMore,
  onSearchVideo,
}: EventCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const description = item.extract || item.text;

  return (
    <Animated.View
      className="bg-surface-container-low rounded-lg border border-[rgba(255,255,255,0.07)] overflow-hidden mb-10"
      style={{ boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.8)', elevation: 8 }}
      entering={FadeInUp.duration(400)}
    >
      {/* Category badge */}
      <View className="px-4 pt-4 pb-3 border-b border-[rgba(255,255,255,0.06)] bg-badge-container-bg flex-row">
        <View className="px-2.5 py-1 rounded-full bg-amber-500/12 border border-amber-500/30 flex-row items-center gap-1.5">
          <MaterialIcons name="bookmark" size={12} color="#f59e0b" />
          <Text
            className="text-amber-300 text-[10px] tracking-widest"
            style={typography.semiBold}
          >
            {categoryName.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Image */}
      <View className="aspect-[4/3] w-full relative">
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            className="w-full h-full"
            contentFit="cover"
            transition={250}
            cachePolicy="memory-disk"
          />
        ) : (
          <View className="w-full h-full bg-surface-container justify-center items-center relative overflow-hidden">
            <View className="w-20 h-20 rounded-2xl bg-amber-500/12 border border-amber-500/25 items-center justify-center shadow-lg">
              <MuseumIcon size={44} color="#f59e0b" secondaryColor="#fbbf24" />
            </View>
            <Text className="text-[10px] text-amber-300/70 uppercase tracking-widest mt-2" style={typography.medium}>
              Archival Chronicle
            </Text>
          </View>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(21, 21, 21, 0.4)', '#151515']}
          locations={[0, 0.6, 1]}
          className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none"
        />
        <View
          className="absolute bottom-3 left-4 flex-row items-center bg-surface-container-high/95 px-3.5 py-1.5 rounded-full border border-amber-500/40 gap-2 shadow-lg"
        >
          <ExhibitsIcon size={16} color="#f59e0b" secondaryColor="#fbbf24" />
          <Text
            className="text-base text-amber-300 tracking-wide"
            style={typography.semiBold}
          >
            {item.year}
          </Text>
        </View>
      </View>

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
          className="text-base leading-6 text-[#d1c5b4]"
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
      <View className="border-t border-[rgba(255,255,255,0.07)] flex-row p-[16px] gap-[12px]">
        <TouchableOpacity
          className="flex-1 flex-row justify-center items-center bg-amber-500 px-[16px] py-[10px] rounded-[10px] gap-[6px] shadow-sm"
          onPress={() => onSearchVideo && onSearchVideo(item)}
          activeOpacity={0.8}
        >
          <PlayIcon size={20} color="#151515" secondaryColor="#3d2800" />
          <Text
            className="text-[#151515] text-[14px]"
            style={typography.semiBold}
          >
            Search Video
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 flex-row justify-center items-center px-[16px] py-[10px] rounded-[10px] border border-outline/50 bg-surface-container-high/60 gap-1.5"
          onPress={() => onReadMore && onReadMore(item)}
          activeOpacity={0.8}
        >
          <Text
            className="text-on-surface text-[14px]"
            style={typography.medium}
          >
            Read More
          </Text>
          <MaterialIcons name="arrow-forward" size={16} color="#e9c176" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
});
