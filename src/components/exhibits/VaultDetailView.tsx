import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { typography } from '../../constants/typography';
import { useVaultStore } from '../../store/useVaultStore';
import { VaultMediaItem } from '../../types/vault';
import { VaultMediaCard } from './VaultMediaCard';
import { EditMediaModal } from './EditMediaModal';
import { useTheme } from '../../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface VaultDetailViewProps {
  vaultId: string;
  onBack: () => void;
  onSelectMedia: (item: VaultMediaItem) => void;
  onOpenImport: (vaultId: string) => void;
  onEditCover: (vaultId: string) => void;
}

export const VaultDetailView = React.memo(function VaultDetailView({
  vaultId,
  onBack,
  onSelectMedia,
  onOpenImport,
  onEditCover,
}: VaultDetailViewProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const vaults = useVaultStore((s) => s.vaults);
  const mediaStore = useVaultStore((s) => s.media);
  const removeMediaFromVault = useVaultStore((s) => s.removeMediaFromVault);
  const deleteVault = useVaultStore((s) => s.deleteVault);
  const updateMedia = useVaultStore((s) => s.updateMedia);

  const [editingItem, setEditingItem] = useState<VaultMediaItem | null>(null);

  const vault = vaults[vaultId];

  const vaultItems = useMemo(() => {
    if (!vault?.mediaIds) return [];
    return vault.mediaIds
      .map((id) => mediaStore[id])
      .filter((item): item is VaultMediaItem => item !== undefined);
  }, [vault, mediaStore]);

  if (!vault) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <Text className="text-on-surface text-base" style={typography.serif}>
          Vault not found.
        </Text>
        <TouchableOpacity
          onPress={onBack}
          className="mt-4 px-4 py-2 rounded-xl bg-primary"
        >
          <Text className="text-xs font-bold text-on-primary">Back to Exhibits</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleDeleteVault = () => {
    deleteVault(vault.id);
    onBack();
  };

  const handleDeleteItem = useCallback((mediaId: string) => {
    removeMediaFromVault(vaultId, mediaId);
  }, [vaultId, removeMediaFromVault]);

  return (
    <View className="flex-1 bg-transparent">
      {/* Top Navigation Bar */}
      <View
        style={{ paddingTop: insets.top, backgroundColor: colors.background }}
        className="border-b border-outline/30 z-20"
      >
        <View className="flex-row items-center justify-between px-4 py-3">
          <TouchableOpacity
            onPress={onBack}
            activeOpacity={0.7}
            className="flex-row items-center gap-1.5 py-1 px-2.5 rounded-lg bg-surface-container border border-outline/40"
          >
            <MaterialIcons name="arrow-back" size={18} color={colors.primary} />
            <Text className="text-xs font-semibold text-primary">All Vaults</Text>
          </TouchableOpacity>

          <View className="items-center max-w-[160px]">
            <Text
              className="text-[10px] uppercase tracking-widest text-primary font-semibold truncate"
              style={typography.semiBold}
            >
              Vault Collection
            </Text>
            <Text
              className="text-sm font-bold text-on-surface truncate"
              style={typography.serif}
              numberOfLines={1}
            >
              {vault.name}
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={handleDeleteVault}
              activeOpacity={0.7}
              className="w-8 h-8 rounded-lg bg-surface-container border border-outline/40 items-center justify-center active:opacity-60"
              accessibilityLabel="Delete this vault"
            >
              <MaterialIcons name="delete-outline" size={17} color={colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onOpenImport(vault.id)}
              activeOpacity={0.8}
              className="flex-row items-center gap-1 px-3 py-1.5 rounded-lg bg-primary shadow-sm"
            >
              <MaterialIcons name="add" size={16} color={colors.onPrimary} />
              <Text className="text-xs font-bold text-on-primary">Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Main Canvas */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Vault Banner Card */}
        <View className="rounded-2xl overflow-hidden border border-outline/40 bg-surface-container-low shadow-xl mb-5">
          <View className="relative h-40 w-full overflow-hidden bg-surface-container-high">
            {vault.coverImage ? (
              <Image
                source={{ uri: vault.coverImage }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <View className="w-full h-full items-center justify-center bg-surface-container">
                <MaterialIcons name="museum" size={40} color={colors.primary} />
              </View>
            )}

            <LinearGradient
              colors={['transparent', 'rgba(10,10,12,0.7)', 'rgba(8,8,10,0.95)']}
              locations={[0.2, 0.65, 0.95]}
              className="absolute inset-0"
            />

            {/* Badges */}
            <View className="absolute top-3 left-3 flex-row items-center gap-2">
              <View className="px-2.5 py-1 rounded-full bg-surface-container-lowest/90 border border-primary/40 flex-row items-center gap-1">
                <MaterialIcons name="lock" size={12} color={colors.primary} />
                <Text className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                  {vault.badge || 'Private Archive'}
                </Text>
              </View>

              <View className="px-2.5 py-1 rounded-full bg-surface-container-lowest/80 border border-outline/30">
                <Text className="text-[10px] text-on-surface-subtle font-medium">
                  {vaultItems.length} {vaultItems.length === 1 ? 'Relic' : 'Relics'}
                </Text>
              </View>
            </View>

            {/* Edit Cover Action */}
            <TouchableOpacity
              onPress={() => onEditCover(vault.id)}
              className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-surface-container-lowest/85 border border-outline/40 flex-row items-center gap-1 active:opacity-70"
            >
              <MaterialIcons name="edit" size={13} color={colors.primary} />
              <Text className="text-[10px] font-semibold text-primary">Edit Cover</Text>
            </TouchableOpacity>

            {/* Details at Bottom of Banner */}
            <View className="absolute bottom-3 left-3 right-3">
              <Text
                className="text-xl font-bold text-on-surface leading-tight drop-shadow-sm"
                style={typography.serif}
              >
                {vault.name}
              </Text>
              {vault.description ? (
                <Text className="text-on-surface-variant text-xs mt-0.5" numberOfLines={2}>
                  {vault.description}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* Section Header */}
        <View className="flex-row items-center justify-between mb-3.5 px-0.5">
          <View>
            <Text
              className="text-xs uppercase tracking-widest text-primary font-bold"
              style={typography.semiBold}
            >
              Vault Artifacts ({vaultItems.length})
            </Text>
            <Text className="text-[11px] text-on-surface-subtle">
              Tap any card to view in full image viewer
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => onOpenImport(vault.id)}
            className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline/40"
          >
            <MaterialIcons name="add-photo-alternate" size={14} color={colors.primary} />
            <Text className="text-xs font-semibold text-primary">Import</Text>
          </TouchableOpacity>
        </View>

        {/* Media Cards Stream / Grid */}
        {vaultItems.length > 0 ? (
          <View className="flex-row flex-wrap -mx-1.5">
            {vaultItems.map((item) => (
              <View key={item.id} className="w-1/2 p-1.5">
                <VaultMediaCard
                  item={item}
                  onPress={onSelectMedia}
                  onDelete={handleDeleteItem}
                  onEdit={(it) => setEditingItem(it)}
                />
              </View>
            ))}
          </View>
        ) : (
          <View className="items-center justify-center p-8 bg-surface-container-low rounded-2xl border border-dashed border-outline my-4">
            <View className="w-14 h-14 rounded-full bg-surface-container items-center justify-center border border-outline mb-3">
              <MaterialIcons name="photo-library" size={28} color={colors.primary} />
            </View>
            <Text className="text-base font-semibold text-on-surface" style={typography.serif}>
              No Relics in this Vault
            </Text>
            <Text className="text-xs text-on-surface-variant text-center max-w-xs mt-1 mb-4 leading-relaxed">
              Import pictures, reels, and videos from your gallery or download via links with custom IDs.
            </Text>
            <TouchableOpacity
              onPress={() => onOpenImport(vault.id)}
              className="px-4 py-2.5 rounded-xl bg-primary flex-row items-center gap-1.5"
            >
              <MaterialIcons name="add" size={18} color={colors.onPrimary} />
              <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">
                Import Media
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Edit Media Modal */}
      <EditMediaModal
        visible={!!editingItem}
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSave={updateMedia}
      />
    </View>
  );
});
