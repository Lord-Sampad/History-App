import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as FileSystem from 'expo-file-system/legacy';
import { sendDownloadCompleteNotification } from './notificationService';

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
 * On Android/iOS: Uses expo-file-system/legacy and expo-media-library/legacy to save to the user's Camera Roll / 'History Archives' gallery album.
 * On Web: Handled separately by imageDownloadService.web.ts.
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

  // Fallback for web if ever evaluated
  if (Platform.OS === 'web') {
    return { success: true, localUri: url };
  }

  // Native Mobile environment (iOS & Android)
  try {
    // Request permission to write to device media gallery
    const { status } = await MediaLibrary.requestPermissionsAsync(true);
    if (status !== 'granted') {
      return {
        success: false,
        error: 'Permission to save images to device gallery was denied.',
      };
    }

    const downloadDir = `${FileSystem.cacheDirectory || ''}gallery_downloads/`;
    const dirInfo = await FileSystem.getInfoAsync(downloadDir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(downloadDir, { intermediates: true });
    }

    const localFileUri = `${downloadDir}${filename}`;
    const downloaded = await FileSystem.downloadAsync(url, localFileUri);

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
    sendDownloadCompleteNotification(preferredName || cleanName);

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
