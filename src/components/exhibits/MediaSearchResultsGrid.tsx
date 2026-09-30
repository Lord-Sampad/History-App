import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { VaultMediaItem } from '../../types/vault';
import { useTheme } from '../../context/ThemeContext';

interface MediaSearchResultsGridProps {
  query: string;
  results: VaultMediaItem[];
  onSelectMedia: (item: VaultMediaItem) => void;
}

export const MediaSearchResultsGrid = React.memo(function MediaSearchResultsGrid({
  query,
  results,
  onSelectMedia,
}: MediaSearchResultsGridProps) {
  const { colors } = useTheme();

  if (!query.trim()) return null;

  return (
    <View className="my-4 p-4 rounded-2xl bg-surface-container-low border border-primary/40">
      <View className="flex-row items-center justify-between mb-3 pb-2 border-b border-outline/30">
        <View className="flex-row items-center gap-1.5">
          <MaterialIcons name="filter-list" size={16} color={colors.primary} />
          <Text className="text-xs font-bold text-primary uppercase tracking-wider">
            ID Search Results ({results.length})
          </Text>
        </View>
        <Text className="text-[11px] text-on-surface-subtle">
          Matching: "{query}"
        </Text>
      </View>

      {results.length === 0 ? (
        <View className="py-6 items-center justify-center">
          <Text className="text-xs text-on-surface-variant italic">
            No media found matching ID "{query}".
          </Text>
        </View>
      ) : (
        <View className="flex-row flex-wrap -mx-1.5">
          {results.map((item) => (
            <View key={item.id} className="w-1/2 p-1.5">
              <TouchableOpacity
                onPress={() => onSelectMedia(item)}
                activeOpacity={0.8}
                className="rounded-xl overflow-hidden border border-outline bg-surface-container shadow-md"
              >
                <View className="h-28 w-full relative bg-surface-container-high">
                  <Image
                    source={{ uri: item.uri }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                  <View className="absolute bottom-1.5 left-1.5 right-1.5 px-2 py-0.5 rounded-md bg-black/80 border border-primary/40">
                    <Text
                      className="text-[10px] font-bold text-primary tracking-wider text-center"
                      numberOfLines={1}
                      style={typography.semiBold}
                    >
                      {item.name || item.id}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
});
