import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { pickMediaFromGallery } from '../../services/vaultGalleryService';
import { downloadMediaToDevice } from '../../services/vaultDownloadService';
import { useVaultStore } from '../../store/useVaultStore';
import { VaultMediaItem, VaultMediaType } from '../../types/vault';
import { MediaNamingCard, MediaImportDraft } from './MediaNamingCard';

interface ImportMediaModalProps {
  visible: boolean;
  vaultId: string | null;
  onClose: () => void;
  onImportComplete?: (count: number) => void;
}

export function ImportMediaModal({
  visible,
  vaultId,
  onClose,
  onImportComplete,
}: ImportMediaModalProps) {
  const addMediaToVault = useVaultStore((s) => s.addMediaToVault);
  const addMultipleMediaToVault = useVaultStore((s) => s.addMultipleMediaToVault);
  const vaults = useVaultStore((s) => s.vaults);

  const vault = vaultId ? vaults[vaultId] : null;

  const [activeTab, setActiveTab] = useState<'gallery' | 'download'>('gallery');
  const [galleryPrefix, setGalleryPrefix] = useState('RELIC');
  const [isImporting, setIsImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Bulk / Single Gallery Import Draft Review state
  const [draftItems, setDraftItems] = useState<MediaImportDraft[]>([]);
  const [currentDraftIndex, setCurrentDraftIndex] = useState(0);

  // Download via Link state
  const [customId, setCustomId] = useState(`RELIC-${Math.floor(1000 + Math.random() * 9000)}`);
  const [downloadName, setDownloadName] = useState('');
  const [downloadType, setDownloadType] = useState<VaultMediaType>('image');
  const [linkUrl, setLinkUrl] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  const handleClose = () => {
    setDraftItems([]);
    setCurrentDraftIndex(0);
    setErrorMsg(null);
    onClose();
  };

  const handleImportGallery = async () => {
    if (!vaultId) return;
    setErrorMsg(null);
    setIsImporting(true);

    try {
      const result = await pickMediaFromGallery(galleryPrefix.trim() || 'RELIC');
      setIsImporting(false);

      if (result.canceled) return;
      if (result.error) {
        setErrorMsg(result.error);
        return;
      }

      if (result.items.length > 0) {
        const drafts: MediaImportDraft[] = result.items.map((item) => ({
          id: item.id,
          uri: item.uri,
          type: item.type,
          name: '',
          width: item.width,
          height: item.height,
        }));

        setDraftItems(drafts);
        setCurrentDraftIndex(0);
      }
    } catch (e: any) {
      setIsImporting(false);
      setErrorMsg(e?.message || 'Failed to import from gallery');
    }
  };

  const handleUpdateDraft = (field: 'name' | 'type' | 'id', value: any) => {
    setDraftItems((prev) => {
      const copy = [...prev];
      if (!copy[currentDraftIndex]) return prev;
      copy[currentDraftIndex] = {
        ...copy[currentDraftIndex],
        [field]: value,
      };
      return copy;
    });
  };

  const handleSaveAllDrafts = () => {
    if (!vaultId || draftItems.length === 0) return;

    const mediaItems: VaultMediaItem[] = draftItems.map((item, idx) => ({
      id: item.id.trim() || `RELIC-${Math.floor(1000 + Math.random() * 9000 + idx)}`,
      vaultId,
      uri: item.uri,
      type: item.type,
      name: item.name.trim() || undefined,
      source: 'gallery',
      addedAt: Date.now(),
      width: item.width,
      height: item.height,
    }));

    addMultipleMediaToVault(vaultId, mediaItems);
    handleClose();
    onImportComplete?.(mediaItems.length);
  };

  const handleDownloadLink = async () => {
    if (!vaultId || !linkUrl.trim()) return;
    setErrorMsg(null);
    setIsDownloading(true);

    const mediaId = customId.trim() || `RELIC-${Date.now().toString().slice(-4)}`;

    try {
      const result = await downloadMediaToDevice(linkUrl.trim(), mediaId);
      setIsDownloading(false);

      if (result.success && result.uri) {
        const newItem: VaultMediaItem = {
          id: mediaId,
          vaultId,
          uri: result.uri,
          type: downloadType,
          name: downloadName.trim() || undefined,
          source: 'download',
          addedAt: Date.now(),
        };

        addMediaToVault(vaultId, newItem);
        setLinkUrl('');
        setDownloadName('');
        setCustomId(`RELIC-${Math.floor(1000 + Math.random() * 9000)}`);
        handleClose();
        onImportComplete?.(1);
      } else {
        setErrorMsg(result.error || 'Download service failed to fetch media.');
      }
    } catch (e: any) {
      setIsDownloading(false);
      setErrorMsg(e?.message || 'Download error');
    }
  };

  if (!vault) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View className="flex-1 bg-black/75 justify-end">
        <View className="bg-surface-container rounded-t-3xl p-5 border-t border-outline max-h-[90%]">
          {/* Header */}
          <View className="flex-row items-center justify-between pb-3 border-b border-outline/30 mb-4">
            <View>
              <Text className="text-base font-bold text-on-surface" style={typography.serif}>
                {draftItems.length > 0 ? 'Name & Review Imported Media' : 'Import Media & Relics'}
              </Text>
              <Text className="text-xs text-on-surface-variant truncate max-w-[220px]">
                Vault: {vault.name}
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleClose}
              className="w-8 h-8 rounded-full bg-surface-container-high items-center justify-center border border-outline/40"
            >
              <MaterialIcons name="close" size={18} color="var(--color-on-surface)" />
            </TouchableOpacity>
          </View>

          {/* Drafts Review Stage (One-by-one naming) */}
          {draftItems.length > 0 ? (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-xs text-on-surface-variant">
                  Step through your imported media to customize titles and categories.
                </Text>
                <View className="px-2.5 py-1 rounded-full bg-primary/20 border border-primary/40">
                  <Text className="text-[11px] font-bold text-primary">
                    {currentDraftIndex + 1} of {draftItems.length}
                  </Text>
                </View>
              </View>

              {/* One-by-one Naming Card */}
              {draftItems[currentDraftIndex] && (
                <MediaNamingCard
                  item={draftItems[currentDraftIndex]}
                  index={currentDraftIndex}
                  total={draftItems.length}
                  onChangeName={(name) => handleUpdateDraft('name', name)}
                  onChangeType={(type) => handleUpdateDraft('type', type)}
                  onChangeId={(id) => handleUpdateDraft('id', id)}
                />
              )}

              {/* Navigation & Confirmation Controls */}
              <View className="space-y-2 mt-2">
                {draftItems.length > 1 && (
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() => setCurrentDraftIndex((prev) => Math.max(0, prev - 1))}
                      disabled={currentDraftIndex === 0}
                      className={`flex-1 py-2.5 rounded-xl border flex-row items-center justify-center gap-1 ${
                        currentDraftIndex === 0
                          ? 'border-outline/20 opacity-40'
                          : 'border-outline/40 bg-surface-container-high'
                      }`}
                    >
                      <MaterialIcons name="arrow-back" size={16} color="var(--color-on-surface)" />
                      <Text className="text-xs font-semibold text-on-surface">Previous</Text>
                    </TouchableOpacity>

                    {currentDraftIndex < draftItems.length - 1 ? (
                      <TouchableOpacity
                        onPress={() => setCurrentDraftIndex((prev) => Math.min(draftItems.length - 1, prev + 1))}
                        className="flex-1 py-2.5 rounded-xl border border-primary bg-primary/10 flex-row items-center justify-center gap-1"
                      >
                        <Text className="text-xs font-semibold text-primary">Next Item</Text>
                        <MaterialIcons name="arrow-forward" size={16} color="var(--color-primary)" />
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={handleSaveAllDrafts}
                        className="flex-1 py-2.5 rounded-xl bg-primary flex-row items-center justify-center gap-1 shadow-md"
                      >
                        <MaterialIcons name="check" size={16} color="var(--color-on-primary)" />
                        <Text className="text-xs font-bold text-on-primary">Finish & Add All</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Primary Action Button */}
                <TouchableOpacity
                  onPress={handleSaveAllDrafts}
                  activeOpacity={0.85}
                  className="w-full py-3.5 rounded-xl bg-primary items-center justify-center flex-row gap-2 shadow-lg mt-1"
                >
                  <MaterialIcons name="check-circle" size={18} color="var(--color-on-primary)" />
                  <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">
                    {draftItems.length > 1
                      ? `Save & Add All (${draftItems.length}) to Vault`
                      : 'Save & Add to Vault'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setDraftItems([])}
                  className="w-full py-2 items-center justify-center"
                >
                  <Text className="text-xs text-on-surface-subtle font-medium">
                    Cancel & Re-select Media
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          ) : (
            <>
              {/* Tab Selector */}
              <View className="flex-row rounded-xl bg-surface-container-low p-1 border border-outline/40 mb-4">
                <TouchableOpacity
                  onPress={() => setActiveTab('gallery')}
                  className={`flex-1 py-2 rounded-lg items-center ${
                    activeTab === 'gallery' ? 'bg-primary' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      activeTab === 'gallery' ? 'text-on-primary font-bold' : 'text-on-surface-variant'
                    }`}
                  >
                    Gallery (Pictures, Reels, Videos)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setActiveTab('download')}
                  className={`flex-1 py-2 rounded-lg items-center ${
                    activeTab === 'download' ? 'bg-primary' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      activeTab === 'download' ? 'text-on-primary font-bold' : 'text-on-surface-variant'
                    }`}
                  >
                    Download via Link
                  </Text>
                </TouchableOpacity>
              </View>

              {errorMsg ? (
                <View className="p-2.5 rounded-lg bg-error-container/40 border border-error/30 mb-3">
                  <Text className="text-xs text-error font-medium">{errorMsg}</Text>
                </View>
              ) : null}

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                {activeTab === 'gallery' ? (
                  <View className="space-y-4">
                    <Text className="text-xs text-on-surface-variant leading-relaxed">
                      Select pictures, reels, and videos from your gallery. You will be able to review and name each item one by one before saving them into the vault.
                    </Text>

                    <View>
                      <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                        ID Prefix (e.g. RELIC, ARTIFACT, ROMAN)
                      </Text>
                      <TextInput
                        value={galleryPrefix}
                        onChangeText={setGalleryPrefix}
                        placeholder="RELIC"
                        placeholderTextColor="var(--color-on-surface-subtle)"
                        className="bg-surface-container-low text-on-surface px-3.5 py-2.5 rounded-xl border border-outline text-xs outline-none"
                        autoCapitalize="characters"
                      />
                      <Text className="text-[10px] text-on-surface-subtle mt-1">
                        Items will be assigned IDs like {galleryPrefix || 'RELIC'}-1041, {galleryPrefix || 'RELIC'}-1042
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={handleImportGallery}
                      disabled={isImporting}
                      activeOpacity={0.85}
                      className="w-full py-3.5 rounded-xl bg-primary items-center justify-center flex-row gap-2 shadow-lg mt-2"
                    >
                      {isImporting ? (
                        <ActivityIndicator size="small" color="var(--color-on-primary)" />
                      ) : (
                        <>
                          <MaterialIcons name="photo-library" size={20} color="var(--color-on-primary)" />
                          <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">
                            Browse Gallery & Import
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View className="space-y-4">
                    <Text className="text-xs text-on-surface-variant leading-relaxed">
                      Paste a remote media URL. The download service will fetch the media, save it into local device storage, and index it in your vault.
                    </Text>

                    {/* Media Type Selector */}
                    <View>
                      <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                        Media Classification *
                      </Text>
                      <View className="flex-row gap-2">
                        <TouchableOpacity
                          onPress={() => setDownloadType('image')}
                          className={`flex-1 py-2 rounded-xl border flex-row items-center justify-center gap-1 ${
                            downloadType === 'image'
                              ? 'bg-primary-container border-primary'
                              : 'bg-surface-container-low border-outline/40'
                          }`}
                        >
                          <MaterialIcons
                            name="photo"
                            size={14}
                            color={downloadType === 'image' ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)'}
                          />
                          <Text
                            className={`text-xs font-semibold ${
                              downloadType === 'image' ? 'text-on-primary-container' : 'text-on-surface-variant'
                            }`}
                          >
                            Picture
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => setDownloadType('video')}
                          className={`flex-1 py-2 rounded-xl border flex-row items-center justify-center gap-1 ${
                            downloadType === 'video'
                              ? 'bg-primary-container border-primary'
                              : 'bg-surface-container-low border-outline/40'
                          }`}
                        >
                          <MaterialIcons
                            name="videocam"
                            size={14}
                            color={downloadType === 'video' ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)'}
                          />
                          <Text
                            className={`text-xs font-semibold ${
                              downloadType === 'video' ? 'text-on-primary-container' : 'text-on-surface-variant'
                            }`}
                          >
                            Video
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => setDownloadType('reel')}
                          className={`flex-1 py-2 rounded-xl border flex-row items-center justify-center gap-1 ${
                            downloadType === 'reel'
                              ? 'bg-primary-container border-primary'
                              : 'bg-surface-container-low border-outline/40'
                          }`}
                        >
                          <MaterialIcons
                            name="video-library"
                            size={14}
                            color={downloadType === 'reel' ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)'}
                          />
                          <Text
                            className={`text-xs font-semibold ${
                              downloadType === 'reel' ? 'text-on-primary-container' : 'text-on-surface-variant'
                            }`}
                          >
                            Reel
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Media Name (Optional) */}
                    <View>
                      <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                        Name / Title (Optional)
                      </Text>
                      <TextInput
                        value={downloadName}
                        onChangeText={setDownloadName}
                        placeholder={
                          downloadType === 'image'
                            ? 'e.g. Marble Bust of Caesar'
                            : 'e.g. Roman Coliseum 4K Reconstruction'
                        }
                        placeholderTextColor="var(--color-on-surface-subtle)"
                        className="bg-surface-container-low text-on-surface px-3.5 py-2.5 rounded-xl border border-outline text-xs outline-none"
                        autoCapitalize="words"
                      />
                    </View>

                    {/* Assign ID */}
                    <View>
                      <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                        Assign Relic ID *
                      </Text>
                      <TextInput
                        value={customId}
                        onChangeText={setCustomId}
                        placeholder="e.g. RELIC-9021"
                        placeholderTextColor="var(--color-on-surface-subtle)"
                        className="bg-surface-container-low text-on-surface px-3.5 py-2.5 rounded-xl border border-outline text-xs outline-none"
                        autoCapitalize="characters"
                      />
                    </View>

                    {/* URL */}
                    <View>
                      <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                        Media URL *
                      </Text>
                      <TextInput
                        value={linkUrl}
                        onChangeText={setLinkUrl}
                        placeholder="https://... direct image or video URL"
                        placeholderTextColor="var(--color-on-surface-subtle)"
                        className="bg-surface-container-low text-on-surface px-3.5 py-2.5 rounded-xl border border-outline text-xs outline-none"
                        autoCapitalize="none"
                      />
                    </View>

                    <TouchableOpacity
                      onPress={handleDownloadLink}
                      disabled={isDownloading || !linkUrl.trim()}
                      activeOpacity={0.85}
                      className={`w-full py-3.5 rounded-xl items-center justify-center flex-row gap-2 shadow-lg mt-2 ${
                        linkUrl.trim() ? 'bg-primary' : 'bg-surface-container-high opacity-50'
                      }`}
                    >
                      {isDownloading ? (
                        <ActivityIndicator size="small" color="var(--color-on-primary)" />
                      ) : (
                        <>
                          <MaterialIcons name="file-download" size={20} color="var(--color-on-primary)" />
                          <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">
                            Download to Device & Save
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
