import * as ImagePicker from 'expo-image-picker';
import { VaultMediaItem, VaultMediaType } from '../types/vault';

export interface GalleryImportResult {
  canceled: boolean;
  items: Array<{
    id: string;
    uri: string;
    type: VaultMediaType;
    width?: number;
    height?: number;
  }>;
  error?: string;
}

/**
 * Imports media (pictures, videos, reels) from device gallery.
 * The images stay in their respective device locations and are indexed with unique IDs.
 */
export async function pickMediaFromGallery(
  idPrefix: string = 'RELIC'
): Promise<GalleryImportResult> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return {
        canceled: true,
        items: [],
        error: 'Gallery access permission was not granted.',
      };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      quality: 0.9,
      selectionLimit: 20,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { canceled: true, items: [] };
    }

    const cleanPrefix = idPrefix.trim().toUpperCase() || 'RELIC';
    const baseNum = Math.floor(1000 + Math.random() * 9000);

    const items = result.assets.map((asset, index) => {
      const type: VaultMediaType =
        asset.type === 'video'
          ? (asset.duration && asset.duration <= 60 ? 'reel' : 'video')
          : 'image';

      const mediaId = `${cleanPrefix}-${baseNum + index}`;

      return {
        id: mediaId,
        uri: asset.uri,
        type,
        width: asset.width,
        height: asset.height,
      };
    });

    return {
      canceled: false,
      items,
    };
  } catch (error: any) {
    console.error('Gallery picker error:', error);
    return {
      canceled: true,
      items: [],
      error: error?.message || 'Failed to open gallery picker',
    };
  }
}

/**
 * Pick a single image from gallery specifically for vault cover artwork.
 */
export async function pickCoverFromGallery(): Promise<{
  canceled: boolean;
  uri?: string;
  error?: string;
}> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { canceled: true, error: 'Permission denied' };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.9,
    });

    if (result.canceled || !result.assets || !result.assets[0]?.uri) {
      return { canceled: true };
    }

    return { canceled: false, uri: result.assets[0].uri };
  } catch (error: any) {
    return { canceled: true, error: error?.message };
  }
}
