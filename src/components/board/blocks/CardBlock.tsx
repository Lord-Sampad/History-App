import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { ImageViewer } from '../../media/ImageViewer';
import { useTheme } from '../../../context/ThemeContext';

type CardStyle = 'text-only' | 'image-text' | 'sub-parts';

interface CardBlockProps {
  id: string;
  content: {
    style?: CardStyle;
    title?: string;
    body?: string;
    imageUri?: string;
    items?: string[];
  };
  isCompleted: boolean;
}

export const CardBlock = React.memo(function CardBlock({
  id,
  content,
  isCompleted,
}: CardBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);
  const cardStyle: CardStyle = content.style || 'text-only';
  const title = content.title || '';
  const body = content.body || '';
  const imageUri = content.imageUri || '';
  const items = content.items || [''];

  const [newItemText, setNewItemText] = useState('');
  const [isViewingImage, setIsViewingImage] = useState(false);

  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        updateBlock(id, { imageUri: result.assets[0].uri });
      }
    } catch {
      // Fallback
    }
  };

  const addItem = () => {
    if (newItemText.trim()) {
      updateBlock(id, { items: [...items, newItemText.trim()] });
      setNewItemText('');
    }
  };

  const removeItem = (idx: number) => {
    const updated = items.filter((_, i) => i !== idx);
    updateBlock(id, { items: updated });
  };

  if (isCompleted) {
    return (
      <View className="my-3 p-4 rounded-xl bg-surface-container border border-outline shadow-md space-y-2.5">
        {cardStyle === 'image-text' && imageUri ? (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => setIsViewingImage(true)}
            className="w-full h-44 rounded-lg overflow-hidden bg-surface-container-high mb-2 relative"
          >
            <Image
              source={{ uri: imageUri }}
              className="w-full h-full"
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={200}
            />
            <View className="absolute bottom-2 right-2 p-1 rounded-full bg-black/60 border border-white/20">
              <MaterialIcons name="zoom-in" size={16} color="#fbf0d9" />
            </View>
          </TouchableOpacity>
        ) : null}

        {title ? (
          <Text className="text-lg font-bold text-on-surface" style={typography.serif}>
            {title}
          </Text>
        ) : null}

        {cardStyle !== 'sub-parts' && body ? (
          <Text className="text-sm text-on-surface-variant leading-6" style={typography.regular}>
            {body}
          </Text>
        ) : null}

        {cardStyle === 'sub-parts' && items.length > 0 ? (
          <View className="space-y-1.5 pt-1">
            {items.map((item, idx) =>
              item.trim() ? (
                <View key={idx} className="flex-row items-start gap-2">
                  <Text className="text-primary text-sm leading-5">•</Text>
                  <Text className="flex-1 text-sm text-on-surface-variant leading-5" style={typography.regular}>
                    {item}
                  </Text>
                </View>
              ) : null
            )}
          </View>
        ) : null}

        <ImageViewer
          url={isViewingImage ? imageUri : null}
          title={title || 'Historical Card'}
          showDownload={true}
          onClose={() => setIsViewingImage(false)}
        />
      </View>
    );
  }

  return (
    <View className="space-y-3">
      {/* Style Chooser Pills */}
      <View className="flex-row items-center gap-1.5 pb-1">
        {(['text-only', 'image-text', 'sub-parts'] as CardStyle[]).map((styleOpt) => {
          const isActive = cardStyle === styleOpt;
          const label =
            styleOpt === 'text-only'
              ? 'Text Only'
              : styleOpt === 'image-text'
              ? 'Image + Text'
              : 'Sub-parts (Bullets)';

          return (
            <TouchableOpacity
              key={styleOpt}
              onPress={() => updateBlock(id, { style: styleOpt })}
              className={`px-2.5 py-1 rounded-full border ${
                isActive
                  ? 'bg-primary/20 border-primary'
                  : 'bg-surface-container border-outline/50'
              }`}
            >
              <Text
                className={`text-[11px] font-medium ${
                  isActive ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Title Input */}
      <TextInput
        value={title}
        onChangeText={(val) => updateBlock(id, { title: val })}
        placeholder="Card Title (e.g. Key Treaties, Military Formations)..."
        placeholderTextColor={colors.onSurfaceSubtle}
        className="text-base font-semibold text-on-surface bg-surface-container px-3 py-2 rounded-lg border border-outline/50 outline-none"
        style={typography.semiBold as any}
      />

      {/* Image selector for image-text */}
      {cardStyle === 'image-text' && (
        <View className="space-y-2">
          {imageUri ? (
            <View className="relative w-full h-36 rounded-lg overflow-hidden bg-surface-container-high border border-outline">
              <Image
                source={{ uri: imageUri }}
                className="w-full h-full"
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={200}
              />
              <TouchableOpacity
                onPress={() => updateBlock(id, { imageUri: '' })}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 items-center justify-center border border-white/20"
              >
                <MaterialIcons name="close" size={14} color="#ffffff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={handlePickImage}
              className="py-2.5 px-3 rounded-lg bg-surface-container border border-dashed border-outline items-center justify-center flex-row gap-1.5"
            >
              <MaterialIcons name="add-photo-alternate" size={16} color={colors.primary} />
              <Text className="text-xs text-on-surface font-medium">Add Card Image</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Body text input if not sub-parts */}
      {cardStyle !== 'sub-parts' && (
        <TextInput
          value={body}
          onChangeText={(val) => updateBlock(id, { body: val })}
          placeholder="Card narrative description or analysis..."
          placeholderTextColor={colors.onSurfaceSubtle}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          className="text-sm text-on-surface bg-surface-container px-3 py-2 rounded-lg border border-outline/50 min-h-[70px] outline-none"
        />
      )}

      {/* Sub-parts (Bullets list manager) */}
      {cardStyle === 'sub-parts' && (
        <View className="space-y-2 bg-surface-container p-2.5 rounded-lg border border-outline/40">
          <Text className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            Bullet Sub-points
          </Text>

          {items.map((item, idx) => (
            <View key={idx} className="flex-row items-center gap-2">
              <Text className="text-primary text-sm">•</Text>
              <TextInput
                value={item}
                onChangeText={(val) => {
                  const updated = [...items];
                  updated[idx] = val;
                  updateBlock(id, { items: updated });
                }}
                placeholder={`Point ${idx + 1}...`}
                placeholderTextColor={colors.onSurfaceSubtle}
                className="flex-1 text-xs text-on-surface bg-surface-container-high px-2 py-1.5 rounded border border-outline/40 outline-none"
              />
              <TouchableOpacity onPress={() => removeItem(idx)} className="p-1">
                <MaterialIcons name="remove-circle-outline" size={16} color="#f87171" />
              </TouchableOpacity>
            </View>
          ))}

          {/* Add new item row */}
          <View className="flex-row gap-2 pt-1">
            <TextInput
              value={newItemText}
              onChangeText={setNewItemText}
              placeholder="Add another bullet point..."
              placeholderTextColor={colors.onSurfaceSubtle}
              className="flex-1 text-xs text-on-surface bg-surface-container-high px-2.5 py-1.5 rounded border border-outline/40 outline-none"
              onSubmitEditing={addItem}
            />
            <TouchableOpacity
              onPress={addItem}
              className="px-3 py-1.5 rounded bg-primary-container border border-primary/30 items-center justify-center"
            >
              <Text className="text-xs font-semibold text-on-primary-container">+ Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
});
