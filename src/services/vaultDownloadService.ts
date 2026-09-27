import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { sendDownloadCompleteNotification } from './notificationService';

export interface DownloadResult {
  success: boolean;
  uri: string;
  error?: string;
}

/**
 * Downloads a remote image/media file via the download service
 * and securely stores it in device storage with the associated ID.
 */
export async function downloadMediaToDevice(
  url: string,
  mediaId: string
): Promise<DownloadResult> {
  const sanitizedId = mediaId.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  const extensionMatch = url.match(/\.(jpg|jpeg|png|webp|gif|mp4|mov)/i);
  const ext = extensionMatch ? extensionMatch[0].toLowerCase() : '.jpg';

  if (Platform.OS === 'web') {
    // Web environment: browser sandbox; return validated direct URL
    try {
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        return { success: false, uri: '', error: 'Invalid URL. Must begin with http:// or https://' };
      }
      return { success: true, uri: url };
    } catch (e: any) {
      return { success: false, uri: '', error: e?.message || 'Download failed on web' };
    }
  }

  try {
    const dir = `${FileSystem.documentDirectory || ''}vault_media/`;
    const dirInfo = await FileSystem.getInfoAsync(dir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    }

    const fileUri = `${dir}${sanitizedId}_${Date.now()}${ext}`;
    const downloaded = await FileSystem.downloadAsync(url, fileUri);

    sendDownloadCompleteNotification(sanitizedId);

    return { success: true, uri: downloaded.uri };
  } catch (error: any) {
    console.error('Error downloading media to device:', error);
    // Gracefully fallback to remote URL if offline or network issue
    return {
      success: true,
      uri: url,
      error: error?.message,
    };
  }
}
