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
import { VaultMediaItem } from '../../types/vault';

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

  // Download via Link state
  const [customId, setCustomId] = useState(`RELIC-${Math.floor(1000 + Math.random() * 9000)}`);
  const [linkUrl, setLinkUrl] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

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
        const mediaItems: VaultMediaItem[] = result.items.map((item) => ({
          id: item.id,
          vaultId,
          uri: item.uri,
          type: item.type,
          source: 'gallery',
          addedAt: Date.now(),
          width: item.width,
          height: item.height,
        }));

        addMultipleMediaToVault(vaultId, mediaItems);
        onClose();
        onImportComplete?.(mediaItems.length);
      }
    } catch (e: any) {
      setIsImporting(false);
      setErrorMsg(e?.message || 'Failed to import from gallery');
    }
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
          type: 'image',
          source: 'download',
          addedAt: Date.now(),
        };

        addMediaToVault(vaultId, newItem);
        setLinkUrl('');
        setCustomId(`RELIC-${Math.floor(1000 + Math.random() * 9000)}`);
        onClose();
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
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/75 justify-end">
        <View className="bg-surface-container rounded-t-3xl p-5 border-t border-outline max-h-[85%]">
          {/* Header */}
          <View className="flex-row items-center justify-between pb-3 border-b border-outline/30 mb-4">
            <View>
              <Text className="text-base font-bold text-on-surface" style={typography.serif}>
                Import Media & Relics
              </Text>
              <Text className="text-xs text-on-surface-variant truncate max-w-[220px]">
                Vault: {vault.name}
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-container-high items-center justify-center border border-outline/40"
            >
              <MaterialIcons name="close" size={18} color="var(--color-on-surface)" />
            </TouchableOpacity>
          </View>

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
                Gallery (Images, Reels, Videos)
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
                  Select pictures, reels, and videos from your gallery. Media stays in its original
                  device location and is indexed under this vault with unique searchable IDs.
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
                  Paste a remote image URL. The download service will fetch the media, save it
                  into local device storage, and index it with your assigned ID.
                </Text>

                <View>
                  <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                    Assign Image ID *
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

                <View>
                  <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                    Media URL *
                  </Text>
                  <TextInput
                    value={linkUrl}
                    onChangeText={setLinkUrl}
                    placeholder="https://images.unsplash.com/... or direct image link"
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
        </View>
      </View>
    </Modal>
  );
}
