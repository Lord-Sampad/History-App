import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { VaultMediaItem, VaultMediaType } from '../../types/vault';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface EditMediaModalProps {
  visible: boolean;
  item: VaultMediaItem | null;
  onClose: () => void;
  onSave: (mediaId: string, updates: Partial<VaultMediaItem>) => void;
}

export function EditMediaModal({
  visible,
  item,
  onClose,
  onSave,
}: EditMediaModalProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [mediaType, setMediaType] = useState<VaultMediaType>('image');

  useEffect(() => {
    if (item) {
      setName(item.name || '');
      setMediaType(item.type);
    }
  }, [item]);

  if (!item) return null;

  const isVideoOrReel = item.type === 'video' || item.type === 'reel';

  const handleSave = () => {
    onSave(item.id, {
      name: name.trim() || undefined,
      type: isVideoOrReel ? mediaType : item.type,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-black/75 items-center justify-center p-4 z-50"
      >
        <View className="w-full max-w-sm bg-surface-container rounded-2xl border border-outline/40 overflow-hidden shadow-2xl">
          {/* Header */}
          <View className="flex-row items-center justify-between px-5 py-4 border-b border-outline/30 bg-surface-container-high">
            <View className="flex-row items-center gap-2">
              <MaterialIcons name="edit" size={18} color={colors.primary} />
              <Text className="text-sm font-bold text-on-surface" style={typography.serif}>
                Edit Media Details
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="w-7 h-7 rounded-full bg-surface-container items-center justify-center border border-outline/30 active:opacity-70"
            >
              <MaterialIcons name="close" size={16} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <View className="p-5 space-y-4">
            {/* Visual Thumbnail */}
            <View className="h-32 w-full rounded-xl overflow-hidden bg-surface-container-lowest border border-outline/30 mb-1">
              <Image source={{ uri: item.uri }} className="w-full h-full" contentFit="cover" />
              <View className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 border border-primary/40">
                <Text className="text-[10px] font-mono font-bold text-primary">
                  {item.id}
                </Text>
              </View>
            </View>

            {/* Name Input */}
            <View>
              <Text className="text-xs font-semibold text-on-surface mb-1.5" style={typography.medium}>
                Item Name / Title
              </Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter custom title or name..."
                placeholderTextColor={colors.onSurfaceSubtle}
                className="w-full h-11 px-3 rounded-xl bg-surface-container-high border border-outline/40 text-xs text-on-surface outline-none"
                autoFocus
              />
            </View>

            {/* Video Type Toggle */}
            {isVideoOrReel && (
              <View>
                <Text className="text-xs font-semibold text-on-surface mb-1.5" style={typography.medium}>
                  Type Classification
                </Text>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => setMediaType('video')}
                    className={`flex-1 py-2 rounded-lg border flex-row items-center justify-center gap-1.5 ${
                      mediaType === 'video'
                        ? 'bg-primary-container border-primary'
                        : 'bg-surface-container-high border-outline/30'
                    }`}
                  >
                    <MaterialIcons
                      name="videocam"
                      size={15}
                      color={mediaType === 'video' ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                    />
                    <Text
                      className={`text-xs font-semibold ${
                        mediaType === 'video' ? 'text-on-primary-container' : 'text-on-surface-variant'
                      }`}
                    >
                      Video
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setMediaType('reel')}
                    className={`flex-1 py-2 rounded-lg border flex-row items-center justify-center gap-1.5 ${
                      mediaType === 'reel'
                        ? 'bg-primary-container border-primary'
                        : 'bg-surface-container-high border-outline/30'
                    }`}
                  >
                    <MaterialIcons
                      name="video-library"
                      size={15}
                      color={mediaType === 'reel' ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                    />
                    <Text
                      className={`text-xs font-semibold ${
                        mediaType === 'reel' ? 'text-on-primary-container' : 'text-on-surface-variant'
                      }`}
                    >
                      Reel
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Action Buttons */}
            <View className="flex-row gap-2 pt-2">
              <TouchableOpacity
                onPress={onClose}
                className="flex-1 py-2.5 rounded-xl border border-outline/40 items-center justify-center active:opacity-70"
              >
                <Text className="text-xs font-semibold text-on-surface-variant">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSave}
                className="flex-1 py-2.5 rounded-xl bg-primary items-center justify-center shadow-md active:opacity-80"
              >
                <Text className="text-xs font-bold text-on-primary">Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
