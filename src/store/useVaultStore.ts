import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Vault, VaultMediaItem } from '../types/vault';

interface VaultStoreState {
  vaults: Record<string, Vault>;
  media: Record<string, VaultMediaItem>;
  selectedCategory: 'all' | 'reels' | 'videos' | 'paintings';
  searchQuery: string;

  // Actions
  setSelectedCategory: (category: 'all' | 'reels' | 'videos' | 'paintings') => void;
  setSearchQuery: (query: string) => void;
  createVault: (params: {
    name: string;
    description?: string;
    coverImage?: string | null;
    coverType?: 'gallery' | 'link' | 'curated';
  }) => string;
  updateVaultCover: (
    vaultId: string,
    coverImage: string,
    coverType?: 'gallery' | 'link' | 'curated'
  ) => void;
  updateVault: (vaultId: string, updates: Partial<Vault>) => void;
  deleteVault: (vaultId: string) => void;
  addMediaToVault: (vaultId: string, item: VaultMediaItem) => void;
  addMultipleMediaToVault: (vaultId: string, items: VaultMediaItem[]) => void;
  removeMediaFromVault: (vaultId: string, mediaId: string) => void;
  updateMedia: (mediaId: string, updates: Partial<VaultMediaItem>) => void;
}

export const useVaultStore = create<VaultStoreState>()(
  persist(
    (set, get) => ({
      vaults: {},
      media: {},
      selectedCategory: 'all',
      searchQuery: '',

      setSelectedCategory: (category) => set({ selectedCategory: category }),
      setSearchQuery: (query) => set({ searchQuery: query }),

      createVault: ({ name, description, coverImage, coverType }) => {
        const id = `vault-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
        const newVault: Vault = {
          id,
          name: name.trim() || 'Untitled Vault',
          description: description?.trim() || 'Personal historical vault',
          coverImage: coverImage || null,
          coverType: coverType || 'gallery',
          badge: 'Private Archive',
          mediaIds: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        set((state) => ({
          vaults: {
            [id]: newVault,
            ...state.vaults,
          },
        }));

        return id;
      },

      updateVaultCover: (vaultId, coverImage, coverType = 'gallery') => {
        set((state) => {
          const vault = state.vaults[vaultId];
          if (!vault) return state;

          return {
            vaults: {
              ...state.vaults,
              [vaultId]: {
                ...vault,
                coverImage,
                coverType,
                updatedAt: Date.now(),
              },
            },
          };
        });
      },

      updateVault: (vaultId, updates) => {
        set((state) => {
          const vault = state.vaults[vaultId];
          if (!vault) return state;

          return {
            vaults: {
              ...state.vaults,
              [vaultId]: {
                ...vault,
                ...updates,
                updatedAt: Date.now(),
              },
            },
          };
        });
      },

      deleteVault: (vaultId) => {
        set((state) => {
          const updatedVaults = { ...state.vaults };
          const vaultToDelete = updatedVaults[vaultId];
          delete updatedVaults[vaultId];

          // Also clean up media belonging to this vault
          const updatedMedia = { ...state.media };
          if (vaultToDelete) {
            vaultToDelete.mediaIds.forEach((mId) => {
              delete updatedMedia[mId];
            });
          }

          return {
            vaults: updatedVaults,
            media: updatedMedia,
          };
        });
      },

      addMediaToVault: (vaultId, item) => {
        set((state) => {
          const vault = state.vaults[vaultId];
          if (!vault) return state;

          const updatedMediaIds = vault.mediaIds.includes(item.id)
            ? vault.mediaIds
            : [...vault.mediaIds, item.id];

          return {
            media: {
              ...state.media,
              [item.id]: { ...item, vaultId },
            },
            vaults: {
              ...state.vaults,
              [vaultId]: {
                ...vault,
                mediaIds: updatedMediaIds,
                updatedAt: Date.now(),
              },
            },
          };
        });
      },

      addMultipleMediaToVault: (vaultId, items) => {
        set((state) => {
          const vault = state.vaults[vaultId];
          if (!vault) return state;

          const newMediaEntries = { ...state.media };
          const newMediaIds = [...vault.mediaIds];

          items.forEach((item) => {
            newMediaEntries[item.id] = { ...item, vaultId };
            if (!newMediaIds.includes(item.id)) {
              newMediaIds.push(item.id);
            }
          });

          return {
            media: newMediaEntries,
            vaults: {
              ...state.vaults,
              [vaultId]: {
                ...vault,
                mediaIds: newMediaIds,
                updatedAt: Date.now(),
              },
            },
          };
        });
      },

      removeMediaFromVault: (vaultId, mediaId) => {
        set((state) => {
          const vault = state.vaults[vaultId];
          if (!vault) return state;

          const updatedMediaIds = vault.mediaIds.filter((id) => id !== mediaId);
          const updatedMedia = { ...state.media };
          delete updatedMedia[mediaId];

          return {
            media: updatedMedia,
            vaults: {
              ...state.vaults,
              [vaultId]: {
                ...vault,
                mediaIds: updatedMediaIds,
                updatedAt: Date.now(),
              },
            },
          };
        });
      },

      updateMedia: (mediaId, updates) => {
        set((state) => {
          const currentItem = state.media[mediaId];
          if (!currentItem) return state;

          return {
            media: {
              ...state.media,
              [mediaId]: {
                ...currentItem,
                ...updates,
              },
            },
          };
        });
      },
    }),
    {
      name: 'vaults-exhibits-store',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const mockVaultIds = [
          'vault-hellenistic',
          'vault-roman-warfare',
          'vault-byzantine',
          'vault-actium',
        ];
        const mockMediaIds = [
          'BRONZE-8041',
          'HELMET-102',
          'STATUE-504',
          'MAP-150CE',
          'TACTICA-44BCE',
          'PAPYRUS-018',
          'ACTIUM-31BCE',
        ];

        let hasMock = false;
        if (state.vaults) {
          for (const id of mockVaultIds) {
            if (state.vaults[id]) {
              hasMock = true;
              break;
            }
          }
        }
        if (!hasMock && state.media) {
          for (const id of mockMediaIds) {
            if (state.media[id]) {
              hasMock = true;
              break;
            }
          }
        }

        if (hasMock) {
          const cleanVaults = { ...(state.vaults || {}) };
          for (const id of mockVaultIds) {
            delete cleanVaults[id];
          }
          const cleanMedia = { ...(state.media || {}) };
          for (const id of mockMediaIds) {
            delete cleanMedia[id];
          }
          useVaultStore.setState({ vaults: cleanVaults, media: cleanMedia });
        }
      },
    }
  )
);
