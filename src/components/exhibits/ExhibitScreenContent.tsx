import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useVaultStore } from '../../store/useVaultStore';
import { VaultMediaItem } from '../../types/vault';
import { ExhibitTopBar } from './ExhibitTopBar';
import { ExhibitHeroStat } from './ExhibitHeroStat';
import { CategoryFilterBar } from './CategoryFilterBar';
import { MediaIdSearchBar } from './MediaIdSearchBar';
import { MediaSearchResultsGrid } from './MediaSearchResultsGrid';
import { CreateVaultTriggerCard } from './CreateVaultTriggerCard';
import { VaultCard } from './VaultCard';
import { VaultDetailView } from './VaultDetailView';
import { CreateVaultModal } from './CreateVaultModal';
import { EditCoverModal } from './EditCoverModal';
import { ImportMediaModal } from './ImportMediaModal';
import { ImageViewer } from '../media/ImageViewer';

export function ExhibitScreenContent() {
  const vaults = useVaultStore((s) => s.vaults);
  const media = useVaultStore((s) => s.media);
  const selectedCategory = useVaultStore((s) => s.selectedCategory);
  const setSelectedCategory = useVaultStore((s) => s.setSelectedCategory);
  const searchQuery = useVaultStore((s) => s.searchQuery);
  const setSearchQuery = useVaultStore((s) => s.setSearchQuery);

  // Screen & Modal States
  const [selectedVaultId, setSelectedVaultId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCoverVaultId, setEditingCoverVaultId] = useState<string | null>(null);
  const [importingVaultId, setImportingVaultId] = useState<string | null>(null);
  const [viewingImageUrl, setViewingImageUrl] = useState<string | null>(null);

  const vaultList = useMemo(() => {
    return Object.values(vaults).sort(
      (a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt)
    );
  }, [vaults]);

  const totalArtifacts = useMemo(() => Object.keys(media).length, [media]);

  // Filtered Media Results when searching by Image ID
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.trim().toLowerCase();

    return Object.values(media).filter((item) => {
      const matchesId = item.id.toLowerCase().includes(query);
      if (selectedCategory === 'all') return matchesId;
      if (selectedCategory === 'paintings') return matchesId && item.type === 'image';
      if (selectedCategory === 'videos') return matchesId && item.type === 'video';
      if (selectedCategory === 'reels') return matchesId && item.type === 'reel';
      return matchesId;
    });
  }, [media, searchQuery, selectedCategory]);

  const handleOpenVault = (vaultId: string) => {
    setSelectedVaultId(vaultId);
  };

  const handleSelectMediaCard = (item: VaultMediaItem) => {
    setViewingImageUrl(item.uri);
  };

  // If a vault is selected, display the vault's items as cards
  if (selectedVaultId) {
    return (
      <View className="flex-1 bg-transparent">
        <VaultDetailView
          vaultId={selectedVaultId}
          onBack={() => setSelectedVaultId(null)}
          onSelectMedia={handleSelectMediaCard}
          onOpenImport={(vId) => setImportingVaultId(vId)}
          onEditCover={(vId) => setEditingCoverVaultId(vId)}
        />

        {/* Edit Cover Modal */}
        <EditCoverModal
          visible={editingCoverVaultId !== null}
          vaultId={editingCoverVaultId}
          onClose={() => setEditingCoverVaultId(null)}
        />

        {/* Import Media (Gallery or Download Link) Modal */}
        <ImportMediaModal
          visible={importingVaultId !== null}
          vaultId={importingVaultId}
          onClose={() => setImportingVaultId(null)}
        />

        {/* Full Image Viewer (when image card is clicked) */}
        <ImageViewer
          url={viewingImageUrl}
          showDownload={false}
          onClose={() => setViewingImageUrl(null)}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-transparent">
      {/* Top Header */}
      <ExhibitTopBar onCreateVaultPress={() => setIsCreateModalOpen(true)} />

      {/* Main Scrollable Canvas */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section & Stats */}
        <ExhibitHeroStat
          totalArtifacts={totalArtifacts}
          totalVaults={vaultList.length}
        />

        {/* 4 Prominent Category Buttons (Reels, Videos, Paintings, All) */}
        <View className="my-4">
          <CategoryFilterBar
            activeCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </View>

        {/* Search Bar for Image IDs */}
        <View className="mb-4">
          <MediaIdSearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            activeCategory={selectedCategory}
          />
        </View>

        {/* Search Results Preview (if searching) */}
        {searchQuery.trim().length > 0 && (
          <MediaSearchResultsGrid
            query={searchQuery}
            results={searchResults}
            onSelectMedia={handleSelectMediaCard}
          />
        )}

        {/* Quick Action: New Custom Vault Trigger */}
        <View className="mb-5">
          <CreateVaultTriggerCard onPress={() => setIsCreateModalOpen(true)} />
        </View>

        {/* Vaults & Galleries Section Header */}
        <View className="mb-4">
          <Text
            className="text-primary text-[10px] uppercase tracking-widest font-semibold"
            style={typography.semiBold}
          >
            Personalized Archives
          </Text>
          <Text className="text-xl font-bold text-on-surface" style={typography.serif}>
            Curated Galleries & Vaults
          </Text>
        </View>

        {/* Vaults Grid or Empty State */}
        {vaultList.length > 0 ? (
          <View>
            {vaultList.map((vault) => (
              <VaultCard
                key={vault.id}
                vault={vault}
                onOpenVault={handleOpenVault}
                onEditCover={(vId) => setEditingCoverVaultId(vId)}
              />
            ))}
          </View>
        ) : (
          <View className="items-center justify-center p-8 bg-surface-container-low rounded-2xl border border-dashed border-outline/50 my-2">
            <View className="w-14 h-14 rounded-2xl bg-surface-container items-center justify-center border border-outline/40 mb-3 shadow-inner">
              <MaterialIcons name="inventory-2" size={28} color="var(--color-primary)" />
            </View>
            <Text className="text-base font-semibold text-on-surface text-center" style={typography.serif}>
              No Vaults Created Yet
            </Text>
            <Text className="text-xs text-on-surface-variant text-center mt-1.5 mb-5 max-w-xs leading-relaxed">
              Organize your historical images, scrolls, reels, and video archives into custom curated vaults.
            </Text>
            <TouchableOpacity
              onPress={() => setIsCreateModalOpen(true)}
              activeOpacity={0.8}
              className="px-5 py-2.5 rounded-xl bg-primary flex-row items-center gap-2 shadow-md"
            >
              <MaterialIcons name="add" size={18} color="var(--color-on-primary)" />
              <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">
                Create Your First Vault
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Curatorial Epilogue Note (Matching Stitch design) */}
        <View className="text-center items-center py-8 mt-4 border-t border-outline/20">
          <MaterialIcons name="auto-awesome" size={22} color="var(--color-primary)" />
          <Text
            className="text-on-surface-variant text-sm italic text-center mt-2 px-6"
            style={typography.serif}
          >
            "Every vault is a sanctuary of preserved memory."
          </Text>
          <Text className="text-on-surface-subtle text-[10px] uppercase tracking-widest mt-1.5 font-semibold">
            Curatorial Wing · Nocturne Archives
          </Text>
        </View>
      </ScrollView>

      {/* Create Vault Modal */}
      <CreateVaultModal
        visible={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onVaultCreated={(newId) => {
          setSelectedVaultId(newId);
          setImportingVaultId(newId);
        }}
      />

      {/* Edit Cover Modal */}
      <EditCoverModal
        visible={editingCoverVaultId !== null}
        vaultId={editingCoverVaultId}
        onClose={() => setEditingCoverVaultId(null)}
      />

      {/* Import Media (Gallery or Download Link) Modal */}
      <ImportMediaModal
        visible={importingVaultId !== null}
        vaultId={importingVaultId}
        onClose={() => setImportingVaultId(null)}
      />

      {/* Full Image Viewer (when searching or viewing) */}
      <ImageViewer
        url={viewingImageUrl}
        showDownload={false}
        onClose={() => setViewingImageUrl(null)}
      />
    </View>
  );
}
