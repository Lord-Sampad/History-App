import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { ImageViewer } from '../../media/ImageViewer';
import { useTheme } from '../../../context/ThemeContext';

export interface ArtifactItem {
  title: string;
  period: string;
  museum: string;
  snippet: string;
  image: string;
}

interface ArtifactCarouselBlockProps {
  id: string;
  content: {
    title?: string;
    artifacts?: ArtifactItem[];
  };
  isCompleted: boolean;
}

export const ArtifactCarouselBlock = React.memo(function ArtifactCarouselBlock({
  id,
  content,
  isCompleted,
}: ArtifactCarouselBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);

  const [viewingArtifact, setViewingArtifact] = useState<ArtifactItem | null>(null);

  const title = content.title || 'Artifact Archive & Evidence';
  const artifacts: ArtifactItem[] = content.artifacts || [];

  if (isCompleted) {
    return (
      <View className="my-3 space-y-2">
        <View className="flex-row items-center justify-between px-1">
          <View className="flex-row items-center gap-1.5">
            <MaterialIcons name="museum" size={18} color={colors.primary} />
            <Text
              className="text-xs uppercase tracking-wider text-primary font-bold"
              style={typography.medium}
            >
              {title}
            </Text>
          </View>
          <Text className="text-[11px] text-on-surface-variant" style={typography.regular}>
            Swipe ({artifacts.length})
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="pb-2 pt-1 -mx-4 px-4"
          contentContainerStyle={{ gap: 12 }}
        >
          {artifacts.map((art, idx) => (
            <View
              key={idx}
              className="w-[230px] rounded-xl bg-surface-container-low border border-outline/30 overflow-hidden shadow-md"
            >
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => setViewingArtifact(art)}
                className="h-32 w-full relative bg-surface-container-lowest overflow-hidden"
              >
                <Image
                  source={{ uri: art.image }}
                  className="w-full h-full"
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  transition={200}
                />
                <View className="absolute top-2 right-2 px-2 py-0.5 rounded bg-surface-container-lowest/80 border border-primary/20">
                  <Text className="text-[10px] text-primary font-semibold" style={typography.medium}>
                    {art.period}
                  </Text>
                </View>
                <View className="absolute bottom-2 right-2 p-1 rounded-full bg-black/60 border border-white/20">
                  <MaterialIcons name="zoom-in" size={14} color="#fbf0d9" />
                </View>
              </TouchableOpacity>

              <View className="p-3">
                <Text
                  className="text-sm font-bold text-on-surface leading-tight mb-1"
                  style={typography.serif}
                  numberOfLines={1}
                >
                  {art.title}
                </Text>
                <Text
                  className="text-xs text-on-surface-variant leading-relaxed line-clamp-2"
                  style={typography.regular}
                  numberOfLines={2}
                >
                  {art.snippet}
                </Text>

                <View className="mt-2.5 pt-2 border-t border-outline/15 flex-row items-center justify-between">
                  <Text className="text-[11px] text-tertiary font-medium" style={typography.medium}>
                    {art.museum}
                  </Text>
                  <MaterialIcons name="arrow-forward" size={14} color={colors.primary} />
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        <ImageViewer
          url={viewingArtifact?.image ?? null}
          title={viewingArtifact?.title}
          showDownload={true}
          onClose={() => setViewingArtifact(null)}
        />
      </View>
    );
  }

  return (
    <View className="bg-surface-container-low p-3.5 rounded-xl border border-outline/40 space-y-3">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <MaterialIcons name="museum" size={18} color={colors.primary} />
          <Text className="text-xs uppercase tracking-wider text-primary font-semibold">
            Artifact Archive Carousel
          </Text>
        </View>
        <Text className="text-xs text-on-surface-variant">
          {artifacts.length} Items
        </Text>
      </View>

      <TextInput
        value={title}
        onChangeText={(text) => updateBlock(id, { ...content, title: text })}
        placeholder="Section Title"
        placeholderTextColor={colors.onSurfaceSubtle}
        className="w-full bg-surface-container text-on-surface px-3 py-2 rounded-lg border border-outline text-xs outline-none font-semibold"
      />

      <View className="space-y-2">
        {artifacts.map((art, idx) => (
          <View key={idx} className="bg-surface-container p-2.5 rounded-lg border border-outline space-y-1.5">
            <View className="flex-row justify-between items-center">
              <Text className="text-xs font-semibold text-primary">Artifact #{idx + 1}</Text>
              <TouchableOpacity
                onPress={() => {
                  const updated = artifacts.filter((_, i) => i !== idx);
                  updateBlock(id, { ...content, artifacts: updated });
                }}
              >
                <MaterialIcons name="delete-outline" size={16} color={colors.error} />
              </TouchableOpacity>
            </View>

            <TextInput
              value={art.title}
              onChangeText={(text) => {
                const updated = [...artifacts];
                updated[idx] = { ...updated[idx], title: text };
                updateBlock(id, { ...content, artifacts: updated });
              }}
              placeholder="Artifact Name"
              placeholderTextColor={colors.onSurfaceSubtle}
              className="bg-surface-container-high text-on-surface px-2.5 py-1 rounded border border-outline text-xs"
            />
            <TextInput
              value={art.period}
              onChangeText={(text) => {
                const updated = [...artifacts];
                updated[idx] = { ...updated[idx], period: text };
                updateBlock(id, { ...content, artifacts: updated });
              }}
              placeholder="Period (e.g. 42 BCE)"
              placeholderTextColor={colors.onSurfaceSubtle}
              className="bg-surface-container-high text-on-surface px-2.5 py-1 rounded border border-outline text-xs"
            />
            <TextInput
              value={art.museum}
              onChangeText={(text) => {
                const updated = [...artifacts];
                updated[idx] = { ...updated[idx], museum: text };
                updateBlock(id, { ...content, artifacts: updated });
              }}
              placeholder="Museum / Location"
              placeholderTextColor={colors.onSurfaceSubtle}
              className="bg-surface-container-high text-on-surface px-2.5 py-1 rounded border border-outline text-xs"
            />
            <TextInput
              value={art.snippet}
              onChangeText={(text) => {
                const updated = [...artifacts];
                updated[idx] = { ...updated[idx], snippet: text };
                updateBlock(id, { ...content, artifacts: updated });
              }}
              placeholder="Snippet description..."
              placeholderTextColor={colors.onSurfaceSubtle}
              className="bg-surface-container-high text-on-surface px-2.5 py-1 rounded border border-outline text-xs"
            />
            <TextInput
              value={art.image}
              onChangeText={(text) => {
                const updated = [...artifacts];
                updated[idx] = { ...updated[idx], image: text };
                updateBlock(id, { ...content, artifacts: updated });
              }}
              placeholder="Image URL"
              placeholderTextColor={colors.onSurfaceSubtle}
              className="bg-surface-container-high text-on-surface px-2.5 py-1 rounded border border-outline text-xs"
            />
          </View>
        ))}

        <TouchableOpacity
          onPress={() => {
            const newItem: ArtifactItem = {
              title: 'New Artifact',
              period: 'c. 100 BCE',
              museum: 'Museum Archive',
              snippet: 'Description of historical artifact...',
              image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957',
            };
            updateBlock(id, { ...content, artifacts: [...artifacts, newItem] });
          }}
          className="w-full py-2 bg-surface-container border border-dashed border-primary rounded-lg items-center"
        >
          <Text className="text-xs font-semibold text-primary">+ Add Artifact Card</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});
