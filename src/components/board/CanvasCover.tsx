import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useBoardStore } from '../../store/useBoardStore';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

import { CinematicArticleHero } from './CinematicArticleHero';

interface CanvasCoverProps {
  isCompleted: boolean;
}

export const CanvasCover = React.memo(function CanvasCover({
  isCompleted,
}: CanvasCoverProps) {
  const { colors } = useTheme();
  const currentBoard = useBoardStore((s) => s.currentBoard);
  const setTitle = useBoardStore((s) => s.setTitle);
  const setCoverImage = useBoardStore((s) => s.setCoverImage);

  const [isUrlModal, setIsUrlModal] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  const coverImage = currentBoard.coverImage;
  const title = currentBoard.title;

  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets[0]?.uri) {
        setCoverImage(result.assets[0].uri);
      }
    } catch {
      // Fallback
    }
  };

  const handleSaveUrl = () => {
    if (urlInput.trim()) {
      setCoverImage(urlInput.trim());
      setUrlInput('');
    }
    setIsUrlModal(false);
  };

  if (isCompleted) {
    return (
      <CinematicArticleHero
        title={title || 'Untitled Historical Presentation'}
        coverImage={coverImage}
        curatorialBadge={currentBoard.curatorialBadge}
        subtitle={currentBoard.subtitle}
        durationBadge={currentBoard.durationBadge}
        impactBadge={currentBoard.impactBadge}
      />
    );
  }

  return (
    <View className="mb-6">
      {/* Cover Image Area - Full Width */}
      {coverImage ? (
        <View className="relative h-56 sm:h-64 w-full overflow-hidden bg-surface-container-high shadow-lg mb-4">
          <Image source={{ uri: coverImage }} className="w-full h-full" resizeMode="cover" />
          <LinearGradient
            colors={['rgba(0,0,0,0.45)', 'transparent', 'rgba(0,0,0,0.65)']}
            locations={[0, 0.4, 1]}
            className="absolute inset-0"
          />
          <TouchableOpacity
            onPress={() => setCoverImage(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/70 items-center justify-center border border-white/25 active:opacity-70 z-10 shadow-md"
            accessibilityLabel="Remove cover image"
          >
            <MaterialIcons name="close" size={18} color="#ffffff" />
          </TouchableOpacity>
        </View>
      ) : null}

      <View className="px-4 space-y-3">
        {!coverImage && (
          <View className="w-full rounded-xl border-2 border-dashed border-outline/60 p-4 items-center justify-center bg-surface-container-low/50">
            <MaterialIcons name="add-photo-alternate" size={28} color={colors.primary} />
            <Text className="text-xs font-semibold text-on-surface mt-1 mb-2.5">
              Add Presentation Cover Image
            </Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={handlePickImage}
                className="px-3 py-1.5 rounded-md bg-surface-container border border-outline flex-row items-center gap-1 active:opacity-70"
              >
                <MaterialIcons name="photo-library" size={14} color={colors.primary} />
                <Text className="text-xs text-on-surface">Upload Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setIsUrlModal(true)}
                className="px-3 py-1.5 rounded-md bg-surface-container border border-outline flex-row items-center gap-1 active:opacity-70"
              >
                <MaterialIcons name="link" size={14} color={colors.primary} />
                <Text className="text-xs text-on-surface">Paste URL</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* URL Input Modal */}
        {isUrlModal && (
          <View className="p-3 bg-surface-container rounded-xl border border-outline space-y-2">
            <Text className="text-xs font-semibold text-on-surface">Cover Image URL:</Text>
            <TextInput
              value={urlInput}
              onChangeText={setUrlInput}
              placeholder="https://images.unsplash.com/..."
              placeholderTextColor={colors.onSurfaceSubtle}
              className="bg-surface-container-high text-on-surface px-3 py-2 rounded-lg border border-outline text-xs outline-none"
              autoCapitalize="none"
            />
            <View className="flex-row justify-end gap-2 pt-1">
              <TouchableOpacity
                onPress={() => setIsUrlModal(false)}
                className="px-3 py-1.5 rounded bg-surface-container-high border border-outline"
              >
                <Text className="text-xs text-on-surface-variant">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveUrl}
                className="px-3 py-1.5 rounded bg-primary"
              >
                <Text className="text-xs font-semibold text-on-primary">Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Main Title Input */}
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Presentation Title (e.g. The Bronze Age Collapse)..."
          placeholderTextColor={colors.onSurfaceSubtle}
          className="text-2xl sm:text-3xl font-extrabold text-on-surface bg-surface-container-low px-3.5 py-3 rounded-xl border border-outline outline-none leading-tight"
          style={typography.serif as any}
        />
      </View>
    </View>
  );
});
