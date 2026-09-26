import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { VaultMediaItem } from '../../types/vault';

interface VaultMediaCardProps {
  item: VaultMediaItem;
  onPress: (item: VaultMediaItem) => void;
  onDelete?: (mediaId: string) => void;
}

export const VaultMediaCard = React.memo(function VaultMediaCard({
  item,
  onPress,
  onDelete,
}: VaultMediaCardProps) {
  const isVideo = item.type === 'video';
  const isReel = item.type === 'reel';

  return (
    <TouchableOpacity
      onPress={() => onPress(item)}
      activeOpacity={0.85}
      className="rounded-2xl overflow-hidden border border-outline/40 bg-surface-container shadow-md group relative mb-3"
    >
      <View className="relative w-full h-40 bg-surface-container-high overflow-hidden">
        <Image
          source={{ uri: item.uri }}
          className="w-full h-full"
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />

        {/* Media Type Badge (Top Left) */}
        {(isVideo || isReel) && (
          <View className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 flex-row items-center gap-1">
            <MaterialIcons
              name={isReel ? 'video-library' : 'videocam'}
              size={12}
              color="var(--color-primary)"
            />
            <Text className="text-[10px] font-semibold text-primary uppercase">
              {isReel ? 'Reel' : 'Video'}
            </Text>
          </View>
        )}

        {/* Delete Quick Action (Top Right) */}
        {onDelete && (
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation?.();
              onDelete(item.id);
            }}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 items-center justify-center border border-white/20 active:bg-black/90"
            accessibilityLabel="Delete item"
          >
            <MaterialIcons name="delete-outline" size={14} color="var(--color-on-surface-subtle)" />
          </TouchableOpacity>
        )}

        {/* ID Footer Bar */}
        <View className="absolute bottom-0 left-0 right-0 p-2.5 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
          <View className="flex-row items-center justify-between">
            <View className="px-2 py-0.5 rounded-md bg-black/80 border border-primary/50 flex-row items-center gap-1">
              <MaterialIcons name="tag" size={12} color="var(--color-primary)" />
              <Text
                className="text-[11px] font-bold text-primary tracking-wider uppercase"
                style={typography.semiBold}
                numberOfLines={1}
              >
                {item.id}
              </Text>
            </View>

            <View className="w-6 h-6 rounded-full bg-surface-container items-center justify-center border border-outline/30">
              <MaterialIcons name="zoom-in" size={14} color="var(--color-on-surface-variant)" />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
});
