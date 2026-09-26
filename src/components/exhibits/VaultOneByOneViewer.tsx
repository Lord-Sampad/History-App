import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useVaultStore } from '../../store/useVaultStore';
import { useTheme } from '../../context/ThemeContext';

interface VaultOneByOneViewerProps {
  visible: boolean;
  vaultId: string | null;
  initialMediaId?: string | null;
  onClose: () => void;
  onOpenImport: (vaultId: string) => void;
}

export function VaultOneByOneViewer({
  visible,
  vaultId,
  initialMediaId,
  onClose,
  onOpenImport,
}: VaultOneByOneViewerProps) {
  const { colors } = useTheme();
  const vaults = useVaultStore((s) => s.vaults);
  const mediaStore = useVaultStore((s) => s.media);
  const removeMediaFromVault = useVaultStore((s) => s.removeMediaFromVault);

  const vault = vaultId ? vaults[vaultId] : null;
  const mediaIds = vault?.mediaIds || [];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (initialMediaId && mediaIds.length > 0) {
      const idx = mediaIds.indexOf(initialMediaId);
      if (idx !== -1) {
        setCurrentIndex(idx);
        return;
      }
    }
    setCurrentIndex(0);
  }, [vaultId, initialMediaId]);

  if (!vault) return null;

  const currentMediaId = mediaIds[currentIndex];
  const currentItem = currentMediaId ? mediaStore[currentMediaId] : null;

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < mediaIds.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleDeleteCurrent = () => {
    if (vaultId && currentMediaId) {
      removeMediaFromVault(vaultId, currentMediaId);
      if (currentIndex >= mediaIds.length - 1 && currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      }
    }
  };

  return (
    <Modal visible={visible} transparent={false} animationType="slide" onRequestClose={onClose}>
      <View className="flex-1" style={{ backgroundColor: colors.background }}>
        {/* Top Header */}
        <View
          className="flex-row items-center justify-between px-4 py-3 border-b border-outline/30 z-20"
          style={{ backgroundColor: colors.background }}
        >
          <TouchableOpacity
            onPress={onClose}
            className="flex-row items-center gap-1.5 py-1 px-2.5 rounded-lg bg-surface-container border border-outline/40"
          >
            <MaterialIcons name="arrow-back" size={18} color="var(--color-on-surface)" />
            <Text className="text-xs font-semibold text-on-surface">Close</Text>
          </TouchableOpacity>

          <View className="items-center max-w-[200px]">
            <Text
              className="text-xs uppercase tracking-widest text-primary font-semibold truncate"
              style={typography.semiBold}
            >
              Vault Viewer
            </Text>
            <Text
              className="text-sm font-bold text-on-surface truncate"
              style={typography.serif}
            >
              {vault.name}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => onOpenImport(vault.id)}
            className="flex-row items-center gap-1 px-3 py-1.5 rounded-lg bg-primary"
          >
            <MaterialIcons name="add" size={16} color="var(--color-on-primary)" />
            <Text className="text-xs font-bold text-on-primary">Add</Text>
          </TouchableOpacity>
        </View>

        {/* Content Area */}
        {mediaIds.length === 0 || !currentItem ? (
          <View className="flex-1 items-center justify-center p-6">
            <View className="w-16 h-16 rounded-full bg-surface-container items-center justify-center border border-outline mb-3">
              <MaterialIcons name="photo-library" size={32} color="var(--color-primary)" />
            </View>
            <Text className="text-base font-bold text-on-surface" style={typography.serif}>
              Vault is Empty
            </Text>
            <Text className="text-xs text-on-surface-variant text-center max-w-xs mt-1 mb-5">
              Import pictures, reels, and videos from your gallery or download via web links with unique IDs.
            </Text>
            <TouchableOpacity
              onPress={() => onOpenImport(vault.id)}
              className="px-5 py-2.5 rounded-xl bg-primary flex-row items-center gap-2"
            >
              <MaterialIcons name="add-circle" size={18} color="var(--color-on-primary)" />
              <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">
                Import Media Now
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="flex-1 justify-between p-4 pb-8">
            {/* Main Individual Image Container */}
            <View className="flex-1 items-center justify-center my-2">
              <View className="w-full h-full max-h-[70vh] rounded-2xl overflow-hidden border border-outline/40 bg-surface-container-low shadow-2xl relative items-center justify-center">
                <Image
                  source={{ uri: currentItem.uri }}
                  className="w-full h-full"
                  resizeMode="contain"
                />

                {/* Only the ID is shown on the image */}
                <View className="absolute bottom-4 left-4 right-4 items-center">
                  <View className="px-4 py-2 rounded-xl bg-black/80 backdrop-blur-md border border-primary/50 shadow-2xl flex-row items-center gap-2">
                    <MaterialIcons name="tag" size={16} color="var(--color-primary)" />
                    <Text
                      className="text-sm font-bold text-primary tracking-widest uppercase"
                      style={typography.semiBold}
                    >
                      {currentItem.id}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Bottom Stepper & Controls */}
            <View className="flex-row items-center justify-between px-2 pt-2">
              <TouchableOpacity
                onPress={handlePrev}
                disabled={currentIndex === 0}
                className={`w-12 h-12 rounded-xl items-center justify-center border ${
                  currentIndex === 0
                    ? 'bg-surface-container-low border-outline/20 opacity-30'
                    : 'bg-surface-container border-outline active:bg-surface-container-high'
                }`}
              >
                <MaterialIcons name="chevron-left" size={28} color="var(--color-primary)" />
              </TouchableOpacity>

              <View className="items-center">
                <Text className="text-xs font-bold text-on-surface">
                  {currentIndex + 1} / {mediaIds.length}
                </Text>
                <TouchableOpacity
                  onPress={handleDeleteCurrent}
                  className="mt-1 flex-row items-center gap-1"
                >
                  <MaterialIcons name="delete-outline" size={14} color="var(--color-on-surface-subtle)" />
                  <Text className="text-[11px] text-on-surface-subtle">Remove</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={handleNext}
                disabled={currentIndex === mediaIds.length - 1}
                className={`w-12 h-12 rounded-xl items-center justify-center border ${
                  currentIndex === mediaIds.length - 1
                    ? 'bg-surface-container-low border-outline/20 opacity-30'
                    : 'bg-surface-container border-outline active:bg-surface-container-high'
                }`}
              >
                <MaterialIcons name="chevron-right" size={28} color="var(--color-primary)" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}
