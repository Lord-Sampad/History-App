import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';
import { Paths, File, Directory } from 'expo-file-system';

const DOWNLOAD_REGISTRY_KEY = '@history_downloaded_images_registry';

interface DownloadRegistryItem {
  url: string;
  localUri?: string;
  downloadedAt: number;
}

/**
 * Checks whether an image URL has already been downloaded to the device gallery or local storage.
 */
export async function isImageDownloaded(url: string | null): Promise<boolean> {
  if (!url) return false;

  // Local device file or content URIs are already on the device
  if (url.startsWith('file://') || url.startsWith('content://') || url.startsWith('blob:')) {
    return true;
  }

  try {
    const raw = await AsyncStorage.getItem(DOWNLOAD_REGISTRY_KEY);
    if (!raw) return false;
    const registry: Record<string, DownloadRegistryItem> = JSON.parse(raw);
    return !!registry[url];
  } catch {
    return false;
  }
}

/**
 * Marks an image URL as downloaded in the local device registry.
 */
export async function markImageAsDownloaded(url: string, localUri?: string): Promise<void> {
  if (!url) return;
  try {
    const raw = await AsyncStorage.getItem(DOWNLOAD_REGISTRY_KEY);
    const registry: Record<string, DownloadRegistryItem> = raw ? JSON.parse(raw) : {};
    registry[url] = {
      url,
      localUri,
      downloadedAt: Date.now(),
    };
    await AsyncStorage.setItem(DOWNLOAD_REGISTRY_KEY, JSON.stringify(registry));
  } catch (e) {
    console.warn('Failed to update download registry:', e);
  }
}

export interface SaveImageResult {
  success: boolean;
  localUri?: string;
  error?: string;
}

/**
 * Downloads a remote image and saves it directly to the user's saved photo gallery on the device.
 * On Android/iOS: Uses expo-file-system and expo-media-library to save to the user's Camera Roll / 'History Archives' gallery album.
 * On Web: Downloads the file directly to the user's device Downloads location.
 */
export async function downloadImageToGallery(
  url: string,
  preferredName?: string
): Promise<SaveImageResult> {
  if (!url) {
    return { success: false, error: 'No image URL provided.' };
  }

  const cleanName = (preferredName || 'history_archive_image')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);

  const extensionMatch = url.match(/\.(jpg|jpeg|png|webp|gif|svg)/i);
  const ext = extensionMatch ? extensionMatch[0].toLowerCase() : '.jpg';
  const filename = `${cleanName}_${Date.now()}${ext}`;

  // 1. Web browser environment
  if (Platform.OS === 'web') {
    try {
      const response = await fetch(url, { mode: 'cors' });
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }
      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);

      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      window.URL.revokeObjectURL(objectUrl);
      await markImageAsDownloaded(url, objectUrl);

      return { success: true, localUri: objectUrl };
    } catch (webErr: any) {
      // Fallback: direct window download trigger
      try {
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.target = '_blank';
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        await markImageAsDownloaded(url, url);
        return { success: true, localUri: url };
      } catch (fallbackErr: any) {
        return {
          success: false,
          error: webErr?.message || 'Unable to download image on web browser.',
        };
      }
    }
  }

  // 2. Native Mobile environment (iOS & Android)
  try {
    // Request permission to write to device media gallery
    const { status } = await MediaLibrary.requestPermissionsAsync(true);
    if (status !== 'granted') {
      return {
        success: false,
        error: 'Permission to save images to device gallery was denied.',
      };
    }

    // Prepare target directory in local app cache
    const targetDir = new Directory(Paths.cache, 'gallery_downloads');
    if (!targetDir.exists) {
      targetDir.create();
    }

    const destinationFile = new File(targetDir, filename);
    const downloaded = await File.downloadFileAsync(url, destinationFile, { idempotent: true });

    if (!downloaded?.uri) {
      throw new Error('Downloaded file uri is invalid.');
    }

    // Save directly to user's device photo gallery
    const asset = await MediaLibrary.createAssetAsync(downloaded.uri);

    // Save into a custom 'History Archives' album in device gallery
    try {
      const album = await MediaLibrary.getAlbumAsync('History Archives');
      if (album === null) {
        await MediaLibrary.createAlbumAsync('History Archives', asset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
      }
    } catch {
      // Fallback: asset already saved to Camera Roll / primary gallery
    }

    await markImageAsDownloaded(url, asset.uri || downloaded.uri);

    return {
      success: true,
      localUri: asset.uri || downloaded.uri,
    };
  } catch (error: any) {
    console.error('Error saving image to device gallery:', error);
    return {
      success: false,
      error: error?.message || 'Failed to save image to device gallery.',
    };
  }
}
