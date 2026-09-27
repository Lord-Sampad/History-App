import AsyncStorage from '@react-native-async-storage/async-storage';

const DOWNLOAD_REGISTRY_KEY = '@history_downloaded_images_registry';

interface DownloadRegistryItem {
  url: string;
  localUri?: string;
  downloadedAt: number;
}

/**
 * Checks whether an image URL has already been downloaded in the local device registry.
 */
export async function isImageDownloaded(url: string | null): Promise<boolean> {
  if (!url) return false;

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
 * Downloads a remote image directly on web browser environments.
 * Safe for SSR / Node static export where window is undefined.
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

  // Safe guard for Node.js static export / SSR
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { success: true, localUri: url };
  }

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
