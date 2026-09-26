import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { typography } from '../../constants/typography';
import { MuseumPainting } from '../../services/museumApis';

interface ImageCardProps {
  painting: MuseumPainting;
  onPress: (url: string, title?: string) => void;
}

export const ImageCard = ({ painting, onPress }: ImageCardProps) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress(painting.imageUrl, painting.title)}
      className="w-full mb-4 bg-surface-container rounded-xl border border-outline overflow-hidden"
    >
      <Image
        source={{ uri: painting.imageUrl }}
        className="w-full h-64 bg-surface-container-high"
        contentFit="cover"
        transition={300}
        cachePolicy="memory-disk"
      />
      <View className="p-4">
        <Text className="text-on-surface text-sm leading-tight mb-1" style={typography.semiBold} numberOfLines={2}>
          {painting.title}
        </Text>
        <Text className="text-on-surface-variant text-xs" style={typography.regular} numberOfLines={1}>
          {painting.artist ? `${painting.artist} • ` : ''}{painting.source}
        </Text>
        {!!painting.date && (
          <Text className="text-primary text-[11px] mt-1" style={typography.medium} numberOfLines={1}>
            {painting.date}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};
