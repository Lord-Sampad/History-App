import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { VaultMediaItem } from '../../types/vault';
import { useTheme } from '../../context/ThemeContext';

interface VaultMediaCardProps {
  item: VaultMediaItem;
  onPress: (item: VaultMediaItem) => void;
  onDelete?: (mediaId: string) => void;
  onEdit?: (item: VaultMediaItem) => void;
}

export const VaultMediaCard = React.memo(function VaultMediaCard({
  item,
  onPress,
  onDelete,
  onEdit,
}: VaultMediaCardProps) {
  const { colors } = useTheme();
  const isVideo = item.type === 'video';
  const isReel = item.type === 'reel';

  return (
    <TouchableOpacity
      onPress={() => onPress(item)}
      activeOpacity={0.85}
      className="rounded-2xl overflow-hidden border border-outline/40 bg-surface-container shadow-md group relative mb-3"
    >
      <View className="relative w-full h-44 bg-surface-container-high overflow-hidden">
        <Image
          source={{ uri: item.uri }}
          className="w-full h-full"
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />

        {/* Media Type Badge (Top Left) */}
        <View className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 flex-row items-center gap-1 shadow-md">
          <MaterialIcons
            name={isReel ? 'video-library' : isVideo ? 'videocam' : 'photo'}
            size={12}
            color={colors.primary}
          />
          <Text className="text-[10px] font-semibold text-primary uppercase">
            {isReel ? 'Reel' : isVideo ? 'Video' : 'Picture'}
          </Text>
        </View>

        {/* Top Right Quick Actions (Edit & Delete) */}
        <View className="absolute top-2.5 right-2.5 flex-row items-center gap-1.5 z-10">
          {onEdit && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation?.();
                onEdit(item);
              }}
              className="w-7 h-7 rounded-full bg-black/75 items-center justify-center border border-white/25 active:bg-black/95 shadow-md"
              accessibilityLabel="Edit item details"
            >
              <MaterialIcons name="edit" size={13} color="#ffffff" />
            </TouchableOpacity>
          )}

          {onDelete && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation?.();
                onDelete(item.id);
              }}
              className="w-7 h-7 rounded-full bg-black/75 items-center justify-center border border-white/25 active:bg-red-950/80 shadow-md"
              accessibilityLabel="Delete item"
            >
              <MaterialIcons name="delete-outline" size={14} color="#ffffff" />
            </TouchableOpacity>
          )}
        </View>

        {/* Name & ID Footer Bar */}
        <View className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/95 via-black/70 to-transparent">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-2">
              {item.name ? (
                <>
                  <Text
                    className="text-xs font-bold text-white leading-tight drop-shadow-sm"
                    style={typography.serif}
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                  <Text className="text-[10px] font-mono text-primary font-semibold mt-0.5">
                    #{item.id}
                  </Text>
                </>
              ) : (
                <View className="px-2 py-0.5 rounded-md bg-black/80 border border-primary/50 self-start flex-row items-center gap-1">
                  <MaterialIcons name="tag" size={12} color={colors.primary} />
                  <Text
                    className="text-[11px] font-bold text-primary tracking-wider uppercase font-mono"
                    numberOfLines={1}
                  >
                    {item.id}
                  </Text>
                </View>
              )}
            </View>

            <View className="w-6 h-6 rounded-full bg-surface-container items-center justify-center border border-outline/30 shadow-sm">
              <MaterialIcons name="zoom-in" size={14} color={colors.onSurfaceVariant} />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
});
