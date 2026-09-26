import { Platform } from 'react-native';
import { Paths, File, Directory } from 'expo-file-system';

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
    const targetDir = new Directory(Paths.document, 'vault_media');
    if (!targetDir.exists) {
      targetDir.create();
    }

    const destinationFile = new File(targetDir, `${sanitizedId}_${Date.now()}${ext}`);
    const downloadedFile = await File.downloadFileAsync(url, destinationFile, { idempotent: true });

    return { success: true, uri: downloadedFile.uri };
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
