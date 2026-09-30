import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { YouTubeVideo } from '../../services/youtubeService';
import { useTheme } from '../../context/ThemeContext';

interface VideoCardProps {
  video: YouTubeVideo;
  onPress: (video: YouTubeVideo) => void;
}

function formatPublishDate(dateString: string): string {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

export const VideoCard = React.memo(function VideoCard({ video, onPress }: VideoCardProps) {
  const { colors } = useTheme();
  const formattedDate = formatPublishDate(video.publishedAt);

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={() => onPress(video)}
      className="w-full mb-4 bg-surface-container rounded-2xl border border-outline overflow-hidden shadow-sm"
    >
      {/* Thumbnail Container with Play Overlay */}
      <View className="relative w-full h-48 bg-surface-container-high overflow-hidden">
        <Image
          source={{ uri: video.thumbnailUrl }}
          className="w-full h-full"
          contentFit="cover"
          transition={300}
          cachePolicy="memory-disk"
        />

        {/* Dark Vignette Gradient */}
        <View className="absolute inset-0 bg-black/30" />

        {/* Play Icon Badge */}
        <View className="absolute inset-0 items-center justify-center">
          <View className="w-12 h-12 rounded-full bg-black/60 border border-primary/60 items-center justify-center backdrop-blur-md">
            <MaterialIcons name="play-arrow" size={28} color={colors.primary} className="ml-0.5" />
          </View>
        </View>

        {/* YouTube Tag Pill */}
        <View className="absolute top-3 right-3 flex-row items-center gap-1 bg-black/75 px-2 py-0.5 rounded-md border border-white/10">
          <MaterialIcons name="smart-display" size={13} color="#ff0000" />
          <Text className="text-[10px] text-white/90 font-medium">YouTube</Text>
        </View>

        {/* Date Pill */}
        {formattedDate ? (
          <View className="absolute bottom-3 right-3 bg-black/75 px-2 py-0.5 rounded-md border border-white/10">
            <Text className="text-[10px] text-on-surface-variant font-medium">{formattedDate}</Text>
          </View>
        ) : null}
      </View>

      {/* Video Metadata */}
      <View className="p-3.5">
        <Text
          className="text-on-surface text-sm leading-snug mb-1.5"
          style={typography.semiBold}
          numberOfLines={2}
        >
          {video.title}
        </Text>

        <View className="flex-row items-center gap-1.5">
          <Text
            className="text-primary text-xs flex-1"
            style={typography.medium}
            numberOfLines={1}
          >
            {video.channelTitle}
          </Text>
          <MaterialIcons name="check-circle" size={13} color={colors.primary} />
        </View>

        {video.description ? (
          <Text
            className="text-on-surface-variant text-[11px] mt-1.5 line-clamp-2 leading-relaxed opacity-85"
            style={typography.regular}
            numberOfLines={2}
          >
            {video.description}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
});
