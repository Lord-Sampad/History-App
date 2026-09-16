import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { EventItem } from '../services/wikipedia';
import { ExhibitsIcon, MuseumIcon, PlayIcon } from './Icons';

interface EventCardProps {
  item: EventItem;
  categoryName?: string;
  onReadMore?: (item: EventItem) => void;
  onSearchVideo?: (item: EventItem) => void;
}

export function EventCard({ item, categoryName = 'Historical Event', onReadMore, onSearchVideo }: EventCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const description = item.extract || item.text;

  return (
    <Animated.View
      className="bg-surface-container-low rounded-lg border border-[rgba(255,255,255,0.1)] overflow-hidden mb-10"
      style={{ boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.8)', elevation: 8 }}
      entering={FadeInUp.duration(400)}
    >
      <View className="px-4 pt-4 pb-3 border-b border-[rgba(255,255,255,0.1)] bg-badge-container-bg flex-row">
        <View className="px-2.5 py-1 rounded bg-surface-container-high border border-primary">
          <Text
            className="text-primary text-[10px] tracking-widest"
            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
          >
            {categoryName.toUpperCase()}
          </Text>
        </View>
      </View>

      <View className="aspect-[4/3] w-full relative">
        {item.image ? (
          <Image 
            source={{ uri: item.image }} 
            className="w-full h-full" 
            contentFit="cover" 
            transition={800} 
            cachePolicy="memory-disk" 
          />
        ) : (
          <View className="w-full h-full bg-surface-container justify-center items-center">
            <MuseumIcon size={48} color="var(--color-outline)" />
          </View>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(20,20,20, 0)', 'var(--color-surface-container-low)']}
          locations={[0, 0.4, 1]}
          className="absolute bottom-0 left-0 right-0 h-[80%]"
        />
        <View
          className="absolute bottom-3 left-4 flex-row items-center bg-surface-container-high px-3.5 py-2 rounded-full border border-surface-container-low-border gap-2"
          style={{ boxShadow: '0px 4px 12px rgba(0,0,0,0.6)' }}
        >
          <ExhibitsIcon size={16} color="var(--color-primary)" />
          <Text
            className="text-base text-primary tracking-wide"
            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
          >
            {item.year}
          </Text>
        </View>
      </View>

      <View className="px-4 pt-2 pb-4">
        <Text
          className="text-4xl leading-[34px] text-on-surface mb-3"
          style={{ fontFamily: 'PlayfairDisplay_600SemiBold' }}
        >
          {item.title || 'Historical Event'}
        </Text>

        <Text
          className="text-base leading-6 text-[#d1c5b4]"
          style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
          numberOfLines={isExpanded ? undefined : 3}
        >
          {description}
        </Text>
        {description.length > 100 && (
          <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
            <Text
              className="text-sm text-primary mt-2"
              style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
            >
              {isExpanded ? 'Show Less' : '...Read More'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View className="flex-row p-[16px] pt-0 gap-[12px]">
        <TouchableOpacity
          className="flex-1 flex-row justify-center items-center bg-primary px-[16px] py-[10px] rounded-[8px] gap-[6px]"
          onPress={() => onSearchVideo && onSearchVideo(item)}
        >
          <PlayIcon size={20} color="var(--color-on-primary)" />
          <Text
            className="text-on-primary text-[14px]"
            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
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
            style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
          >
            Read More
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
