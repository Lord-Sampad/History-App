export interface DownloadResult {
  success: boolean;
  uri: string;
  error?: string;
}

/**
 * Web environment: browser sandbox; returns validated direct URL.
 * Completely avoids native file system module dependencies on web.
 */
export async function downloadMediaToDevice(
  url: string,
  _mediaId: string
): Promise<DownloadResult> {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return { success: false, uri: '', error: 'Invalid URL. Must begin with http:// or https://' };
  }
  return { success: true, uri: url };
}
