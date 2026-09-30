import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { pickCoverFromGallery } from '../../services/vaultGalleryService';
import { useVaultStore } from '../../store/useVaultStore';
import { useTheme } from '../../context/ThemeContext';

interface CreateVaultModalProps {
  visible: boolean;
  onClose: () => void;
  onVaultCreated?: (vaultId: string) => void;
}

export function CreateVaultModal({
  visible,
  onClose,
  onVaultCreated,
}: CreateVaultModalProps) {
  const { colors } = useTheme();
  const createVault = useVaultStore((s) => s.createVault);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverType, setCoverType] = useState<'gallery' | 'link'>('gallery');
  const [urlInput, setUrlInput] = useState('');
  const [isPickingImage, setIsPickingImage] = useState(false);

  const handlePickFromGallery = async () => {
    setIsPickingImage(true);
    const res = await pickCoverFromGallery();
    setIsPickingImage(false);
    if (!res.canceled && res.uri) {
      setCoverImage(res.uri);
      setCoverType('gallery');
    }
  };

  const handleApplyUrl = () => {
    if (urlInput.trim()) {
      setCoverImage(urlInput.trim());
      setCoverType('link');
    }
  };

  const handleCreate = () => {
    if (!name.trim()) return;

    const newId = createVault({
      name: name.trim(),
      description: description.trim() || undefined,
      coverImage: coverImage || urlInput.trim() || null,
      coverType,
    });

    // Reset fields
    setName('');
    setDescription('');
    setCoverImage(null);
    setUrlInput('');
    onClose();
    onVaultCreated?.(newId);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/70 justify-end">
        <View className="bg-surface-container rounded-t-3xl p-5 border-t border-outline max-h-[90%]">
          {/* Header */}
          <View className="flex-row items-center justify-between pb-3 border-b border-outline/30 mb-4">
            <View>
              <Text className="text-lg font-bold text-on-surface" style={typography.serif}>
                Create New Vault
              </Text>
              <Text className="text-xs text-on-surface-variant">
                Curate a personal archive with dedicated cover & relics
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-container-high items-center justify-center border border-outline/50"
            >
              <MaterialIcons name="close" size={18} color={colors.onSurface} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Vault Name */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                Vault Name *
              </Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Hellenistic Bronze & Statuary"
                placeholderTextColor={colors.onSurfaceSubtle}
                className="bg-surface-container-low text-on-surface px-3.5 py-3 rounded-xl border border-outline text-sm outline-none"
              />
            </View>

            {/* Description */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-on-surface-variant mb-1 uppercase tracking-wider">
                Curatorial Thesis / Description
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="e.g. Lost-wax cast masterpieces, temple bronzes"
                placeholderTextColor={colors.onSurfaceSubtle}
                className="bg-surface-container-low text-on-surface px-3.5 py-2.5 rounded-xl border border-outline text-xs outline-none"
              />
            </View>

            {/* Cover Image Selector */}
            <View className="mb-5">
              <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                Cover Artwork (Gallery or Link)
              </Text>

              {coverImage ? (
                <View className="relative w-full h-36 rounded-xl overflow-hidden border border-outline mb-2.5">
                  <Image source={{ uri: coverImage }} className="w-full h-full" resizeMode="cover" />
                  <TouchableOpacity
                    onPress={() => setCoverImage(null)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 items-center justify-center border border-white/30"
                  >
                    <MaterialIcons name="close" size={16} color="#fff" />
                  </TouchableOpacity>
                </View>
              ) : null}

              <View className="flex-row gap-2 mb-2">
                <TouchableOpacity
                  onPress={handlePickFromGallery}
                  disabled={isPickingImage}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-surface-container-low border border-outline items-center justify-center flex-row gap-2 active:opacity-70"
                >
                  {isPickingImage ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <>
                      <MaterialIcons name="photo-library" size={18} color={colors.primary} />
                      <Text className="text-xs font-semibold text-on-surface">Gallery</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center gap-2">
                <TextInput
                  value={urlInput}
                  onChangeText={setUrlInput}
                  placeholder="Or paste cover image URL..."
                  placeholderTextColor={colors.onSurfaceSubtle}
                  className="flex-1 bg-surface-container-low text-on-surface px-3 py-2 rounded-xl border border-outline text-xs outline-none"
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={handleApplyUrl}
                  className="px-3 py-2 rounded-xl bg-surface-container-high border border-outline"
                >
                  <Text className="text-xs font-semibold text-primary">Apply</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Create Button */}
            <TouchableOpacity
              onPress={handleCreate}
              disabled={!name.trim()}
              activeOpacity={0.85}
              className={`w-full py-3.5 rounded-xl items-center justify-center flex-row gap-2 shadow-lg ${
                name.trim() ? 'bg-primary' : 'bg-surface-container-high opacity-50'
              }`}
            >
              <MaterialIcons name="check" size={18} color={colors.onPrimary} />
              <Text className="text-sm font-bold text-on-primary">
                Establish Vault
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
