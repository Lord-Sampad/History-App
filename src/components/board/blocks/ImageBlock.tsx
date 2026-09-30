import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { ImageViewer } from '../../media/ImageViewer';
import { useTheme } from '../../../context/ThemeContext';

interface ImageBlockProps {
  id: string;
  content: { uri?: string; caption?: string };
  isCompleted: boolean;
}

export const ImageBlock = React.memo(function ImageBlock({
  id,
  content,
  isCompleted,
}: ImageBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);
  const uri = content.uri || '';
  const caption = content.caption || '';
  const [isUrlModal, setIsUrlModal] = useState(false);
  const [tempUrl, setTempUrl] = useState(uri);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        alert('Permission to access photos is needed to upload an exhibit image.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets[0]?.uri) {
        updateBlock(id, { uri: result.assets[0].uri });
      }
    } catch {
      // Fallback
    }
  };

  const handleSaveUrl = () => {
    if (tempUrl.trim()) {
      updateBlock(id, { uri: tempUrl.trim() });
    }
    setIsUrlModal(false);
  };

  if (isCompleted) {
    if (!uri) return null;
    return (
      <View className="my-4">
        <TouchableOpacity
          onPress={() => setIsViewerOpen(true)}
          activeOpacity={0.9}
          className="w-full h-56 sm:h-72 rounded-xl overflow-hidden bg-surface-container-high border border-outline/30 shadow-md relative"
          accessibilityLabel={`View ${caption || 'artwork'}`}
        >
          <Image
            source={{ uri }}
            className="w-full h-full"
            resizeMode="cover"
          />
          <View className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 items-center justify-center border border-white/20">
            <MaterialIcons name="zoom-in" size={18} color="#ffffff" />
          </View>
        </TouchableOpacity>
        {caption ? (
          <Text
            className="text-xs text-on-surface-variant text-center mt-2 italic"
            style={typography.regular}
          >
            {caption}
          </Text>
        ) : null}

        <ImageViewer
          url={isViewerOpen ? uri : null}
          title={caption || 'Archival Artwork'}
          showDownload={true}
          onClose={() => setIsViewerOpen(false)}
        />
      </View>
    );
  }

  return (
    <View className="space-y-3">
      {uri ? (
        <View className="relative w-full h-48 rounded-lg overflow-hidden bg-surface-container-high border border-outline">
          <Image source={{ uri }} className="w-full h-full" resizeMode="cover" />
          <TouchableOpacity
            onPress={() => updateBlock(id, { uri: '' })}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 items-center justify-center border border-white/20"
          >
            <MaterialIcons name="close" size={16} color="#ffffff" />
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={handlePickImage}
            className="flex-1 py-3 px-2 rounded-lg bg-surface-container border border-dashed border-outline items-center justify-center flex-row gap-1.5 active:opacity-70"
          >
            <MaterialIcons name="photo-library" size={18} color={colors.primary} />
            <Text className="text-xs font-semibold text-on-surface">Upload Image</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setTempUrl(uri);
              setIsUrlModal(true);
            }}
            className="flex-1 py-3 px-2 rounded-lg bg-surface-container border border-dashed border-outline items-center justify-center flex-row gap-1.5 active:opacity-70"
          >
            <MaterialIcons name="link" size={18} color={colors.primary} />
            <Text className="text-xs font-semibold text-on-surface">Paste URL</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* URL Input Row if opened */}
      {isUrlModal && (
        <View className="p-3 bg-surface-container rounded-lg border border-outline space-y-2">
          <Text className="text-[11px] text-on-surface-variant font-medium">Image Direct URL:</Text>
          <TextInput
            value={tempUrl}
            onChangeText={setTempUrl}
            placeholder="https://images.unsplash.com/..."
            placeholderTextColor={colors.onSurfaceSubtle}
            className="bg-surface-container-high text-on-surface px-3 py-2 rounded border border-outline text-xs outline-none"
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

      {/* Caption Input */}
      <TextInput
        value={caption}
        onChangeText={(val) => updateBlock(id, { caption: val })}
        placeholder="Photo caption or historical archive source..."
        placeholderTextColor={colors.onSurfaceSubtle}
        className="text-xs text-on-surface bg-surface-container px-3 py-2 rounded-lg border border-outline/40 outline-none italic"
      />
    </View>
  );
});
