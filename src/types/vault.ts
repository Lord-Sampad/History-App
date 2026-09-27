export type VaultMediaType = 'image' | 'video' | 'reel';

export interface VaultMediaItem {
  id: string; // e.g. "RELIC-8041", "IMG-101", user defined or auto-generated ID
  vaultId: string;
  uri: string; // Local device gallery URI, downloaded file URI, or remote URL
  type: VaultMediaType;
  source: 'gallery' | 'download' | 'curated';
  addedAt: number;
  name?: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface Vault {
  id: string;
  name: string;
  description?: string;
  coverImage: string | null;
  coverType?: 'gallery' | 'link' | 'curated';
  badge?: string; // e.g. "Private Archive", "Shared Wing", "Cartographic Study"
  category?: 'paintings' | 'videos' | 'reels' | 'artifacts';
  mediaIds: string[]; // List of media item IDs in this vault
  createdAt: number;
  updatedAt: number;
}

export type ExhibitCategory = 'all' | 'reels' | 'videos' | 'paintings';
