import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { pickCoverFromGallery } from '../../services/vaultGalleryService';
import { useVaultStore } from '../../store/useVaultStore';
import { useTheme } from '../../context/ThemeContext';

interface EditCoverModalProps {
  visible: boolean;
  vaultId: string | null;
  onClose: () => void;
}

export function EditCoverModal({ visible, vaultId, onClose }: EditCoverModalProps) {
  const { colors } = useTheme();
  const vaults = useVaultStore((s) => s.vaults);
  const updateVaultCover = useVaultStore((s) => s.updateVaultCover);

  const vault = vaultId ? vaults[vaultId] : null;

  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [isPickingImage, setIsPickingImage] = useState(false);

  useEffect(() => {
    if (vault) {
      setCoverUri(vault.coverImage);
      setUrlInput(vault.coverType === 'link' ? vault.coverImage || '' : '');
    }
  }, [vault]);

  const handlePickFromGallery = async () => {
    setIsPickingImage(true);
    const res = await pickCoverFromGallery();
    setIsPickingImage(false);
    if (!res.canceled && res.uri && vaultId) {
      setCoverUri(res.uri);
      updateVaultCover(vaultId, res.uri, 'gallery');
      onClose();
    }
  };

  const handleSaveUrl = () => {
    if (urlInput.trim() && vaultId) {
      updateVaultCover(vaultId, urlInput.trim(), 'link');
      onClose();
    }
  };

  if (!vault) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/75 justify-center items-center p-5">
        <View className="bg-surface-container rounded-2xl p-5 border border-outline w-full max-w-sm">
          {/* Header */}
          <View className="flex-row items-center justify-between pb-3 border-b border-outline/30 mb-3">
            <View>
              <Text className="text-base font-bold text-on-surface" style={typography.serif}>
                Edit Vault Cover
              </Text>
              <Text className="text-xs text-on-surface-variant truncate max-w-[200px]">
                {vault.name}
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              className="w-7 h-7 rounded-full bg-surface-container-high items-center justify-center border border-outline/40"
            >
              <MaterialIcons name="close" size={16} color={colors.onSurface} />
            </TouchableOpacity>
          </View>

          {/* Current Cover Preview */}
          {coverUri ? (
            <View className="w-full h-36 rounded-xl overflow-hidden border border-outline mb-3">
              <Image source={{ uri: coverUri }} className="w-full h-full" resizeMode="cover" />
            </View>
          ) : (
            <View className="w-full h-24 rounded-xl border border-dashed border-outline items-center justify-center mb-3 bg-surface-container-low">
              <Text className="text-xs text-on-surface-subtle">No cover image set</Text>
            </View>
          )}

          {/* Gallery Option */}
          <TouchableOpacity
            onPress={handlePickFromGallery}
            disabled={isPickingImage}
            activeOpacity={0.8}
            className="w-full py-3 rounded-xl bg-surface-container-low border border-outline items-center justify-center flex-row gap-2 mb-3"
          >
            {isPickingImage ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <MaterialIcons name="photo-library" size={18} color={colors.primary} />
                <Text className="text-xs font-semibold text-on-surface">
                  Choose from Gallery
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Link Option */}
          <Text className="text-[11px] font-semibold text-on-surface-variant mb-1 uppercase tracking-wider">
            Or Paste Web Image Link:
          </Text>
          <View className="flex-row items-center gap-2 mb-4">
            <TextInput
              value={urlInput}
              onChangeText={setUrlInput}
              placeholder="https://..."
              placeholderTextColor={colors.onSurfaceSubtle}
              className="flex-1 bg-surface-container-low text-on-surface px-3 py-2 rounded-xl border border-outline text-xs outline-none"
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={handleSaveUrl}
              className="px-3 py-2 rounded-xl bg-primary"
            >
              <Text className="text-xs font-bold text-on-primary">Save</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={onClose}
            className="w-full py-2.5 rounded-xl bg-surface-container-high border border-outline items-center"
          >
            <Text className="text-xs text-on-surface-variant">Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
