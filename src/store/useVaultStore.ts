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
}

const INITIAL_MEDIA: Record<string, VaultMediaItem> = {
  'BRONZE-8041': {
    id: 'BRONZE-8041',
    vaultId: 'vault-hellenistic',
    uri: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=800&q=80',
    type: 'image',
    source: 'curated',
    addedAt: 1710400000000,
  },
  'HELMET-102': {
    id: 'HELMET-102',
    vaultId: 'vault-hellenistic',
    uri: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=800&q=80',
    type: 'image',
    source: 'curated',
    addedAt: 1710400100000,
  },
  'STATUE-504': {
    id: 'STATUE-504',
    vaultId: 'vault-hellenistic',
    uri: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
    type: 'image',
    source: 'curated',
    addedAt: 1710400200000,
  },
  'MAP-150CE': {
    id: 'MAP-150CE',
    vaultId: 'vault-roman-warfare',
    uri: 'https://images.unsplash.com/photo-1524850011238-e3d235c7d4c9?auto=format&fit=crop&w=800&q=80',
    type: 'image',
    source: 'curated',
    addedAt: 1710400300000,
  },
  'TACTICA-44BCE': {
    id: 'TACTICA-44BCE',
    vaultId: 'vault-roman-warfare',
    uri: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
    type: 'image',
    source: 'curated',
    addedAt: 1710400400000,
  },
  'PAPYRUS-018': {
    id: 'PAPYRUS-018',
    vaultId: 'vault-byzantine',
    uri: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
    type: 'image',
    source: 'curated',
    addedAt: 1710400500000,
  },
  'ACTIUM-31BCE': {
    id: 'ACTIUM-31BCE',
    vaultId: 'vault-actium',
    uri: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
    type: 'video',
    source: 'curated',
    addedAt: 1710400600000,
  },
};

const INITIAL_VAULTS: Record<string, Vault> = {
  'vault-hellenistic': {
    id: 'vault-hellenistic',
    name: 'Hellenistic Bronze & Statuary',
    description: 'Lost-wax cast masterpieces, armory & temple bronzes',
    coverImage:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDaz_W1CTubHeT3dx9U_WvWR2_Fw-0PvYnf2QVgLwRW2pnOQf8wS35-CILE2mVnRo73FOiEunbY2oW-165me_NmMBSswnJjiqgd9WVfite-Ig9ofwYV7GHdpIXrjwk7fTvteO5Ny0VAafPZUPBGV-7Zdm0wVE27vm05CmgvPqBOw1rBGf89CRZ2nBhtlfI94Enko9wJWUJJ-ozxCcof5sZUb-x2ShvGgMXgM3sJTIWsvUG4CMrjkjVk',
    coverType: 'curated',
    badge: 'Private Archive',
    category: 'paintings',
    mediaIds: ['BRONZE-8041', 'HELMET-102', 'STATUE-504'],
    createdAt: 1710300000000,
    updatedAt: 1710400200000,
  },
  'vault-roman-warfare': {
    id: 'vault-roman-warfare',
    name: 'Imperial Roman Warfare & Cartography',
    description: 'Siege engines, battle charts of Alesia & frontier forts',
    coverImage:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDrQnYM--FwRPwDRmcp_4fex9CscXk6QORBcZhgA9DDWjYd8smD9LVvq0SSr9D93XrXEwdNe1tDraTKxpT0wgNH5VF5NvgRguT3-VVt4QwQF2T034wiegya37PBPMAiwfdFPdoNvjekYnhOHkSMTIC_c_zdxTPGf1kA4twYMs4nDnJO7eVKVV0_ZjmiaDFLV_81EFNpBC4gwPXHm6giIGtg9QyCtMj0gf-SfS5m9P5wrgk08CwOK4pU',
    coverType: 'curated',
    badge: 'Shared Wing',
    category: 'paintings',
    mediaIds: ['MAP-150CE', 'TACTICA-44BCE'],
    createdAt: 1710310000000,
    updatedAt: 1710400400000,
  },
  'vault-byzantine': {
    id: 'vault-byzantine',
    name: 'Byzantine Restorations & Fresco',
    description: 'Fresco leaf, charred carbonized papyrus scrolls',
    coverImage:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDcuSTCqSYt7cC5v71AUy84_rOW5D8OQSRcDJoqFTXeCjAEaVZbi9Vj_uDEneN6IUDp2oeLi-jUDzYwlVc3y0SjViKT-bocBjos4d1habi--bQSmUBkmW_mmcBr12qpK1_x4yjDdJrFtsb4PI7Ufxz0o6nzejcisKWmvLY8Vu8dO2EJ2VlBVFjg4BRtlg2RFBnPU0o28aofyKpwXPS_AlG55TbUJy2OwHDsfFBlV7bwx9emMdVXJnWn',
    coverType: 'curated',
    badge: 'Private',
    category: 'paintings',
    mediaIds: ['PAPYRUS-018'],
    createdAt: 1710320000000,
    updatedAt: 1710400500000,
  },
  'vault-actium': {
    id: 'vault-actium',
    name: 'Naval Engagements & Triremes',
    description: 'Dramatic naval battles and maritime engineering',
    coverImage:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAFTZm0Frxga6DhQXQ86r7ureStYRaRz6U_HLAtnToOTM4a6MoFZL1Fv6o2zVgmVZfrwwcRvlWyNbPsLqkdJRjIpxnUpsUxr9vdhf5njDERmBtTUF67oOTIUCpRPJW8VFY2oGIIXKLOvqdhVZ0OQpVNHkGbLX0zdM4AsoIF3eHfBDDJjKOx4PJ91gjH9uFxj5nldQ39ye9bkq2wVM2A4S2miYrjutOqpLY7D1AbvgHAEQZl-44UZYAI',
    coverType: 'curated',
    badge: 'Shared',
    category: 'videos',
    mediaIds: ['ACTIUM-31BCE'],
    createdAt: 1710330000000,
    updatedAt: 1710400600000,
  },
};

export const useVaultStore = create<VaultStoreState>()(
  persist(
    (set, get) => ({
      vaults: INITIAL_VAULTS,
      media: INITIAL_MEDIA,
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
    }),
    {
      name: 'vaults-exhibits-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
