import AsyncStorage from '@react-native-async-storage/async-storage';

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  channelTitle: string;
  publishedAt: string;
  thumbnailUrl: string;
}

export interface YouTubeSearchResult {
  videos: YouTubeVideo[];
  nextPageToken?: string;
  error?: 'NO_API_KEY' | 'QUOTA_EXCEEDED' | 'NETWORK_ERROR' | string;
}

const STORAGE_CACHE_PREFIX = '@youtube_cache_';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

// In-memory query cache for instant navigation without quota cost
const memoryCache = new Map<string, { timestamp: number; result: YouTubeSearchResult }>();

/**
 * Decodes standard HTML entities commonly returned by the YouTube Data API.
 */
function decodeHtmlEntities(text: string): string {
  if (!text) return '';
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, dec) => {
      try {
        return String.fromCharCode(Number(dec));
      } catch {
        return '';
      }
    });
}

/**
 * Retrieves the YouTube API key from environment variables.
 */
export function getYouTubeApiKey(): string | null {
  return process.env.EXPO_PUBLIC_YOUTUBE_API_KEY?.trim() || null;
}

export type VideoLanguage = 'en' | 'hi';

/**
 * Searches YouTube for historical videos and documentaries using the YouTube Data API v3.
 * Caches results in memory and on disk to strictly conserve API quota limits.
 */
export async function searchYouTubeVideos(
  query: string,
  options?: { pageToken?: string; forceRefresh?: boolean; language?: VideoLanguage }
): Promise<YouTubeSearchResult> {
  const trimmed = query.trim();
  if (!trimmed) return { videos: [] };

  const lang = options?.language || 'en';
  const cacheKey = `${trimmed.toLowerCase()}_${lang}_${options?.pageToken || ''}`;

  // 1. Check in-memory session cache
  if (!options?.forceRefresh) {
    const memoryHit = memoryCache.get(cacheKey);
    if (memoryHit && Date.now() - memoryHit.timestamp < CACHE_TTL_MS) {
      return memoryHit.result;
    }

    // 2. Check persistent disk cache
    try {
      const diskData = await AsyncStorage.getItem(`${STORAGE_CACHE_PREFIX}${cacheKey}`);
      if (diskData) {
        const parsed = JSON.parse(diskData);
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
          memoryCache.set(cacheKey, { timestamp: parsed.timestamp, result: parsed.result });
          return parsed.result;
        }
      }
    } catch {}
  }

  // 3. Resolve API Key
  const apiKey = getYouTubeApiKey();
  if (!apiKey) {
    return { videos: [], error: 'NO_API_KEY' };
  }

  try {
    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      videoEmbeddable: 'true',
      maxResults: '18',
      q: trimmed,
      relevanceLanguage: lang,
      key: apiKey,
    });

    if (options?.pageToken) {
      params.append('pageToken', options.pageToken);
    }

    const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`);

    if (!response.ok) {
      if (response.status === 403) {
        return { videos: [], error: 'QUOTA_EXCEEDED' };
      }
      return { videos: [], error: `YouTube API returned status ${response.status}` };
    }

    const data = await response.json();
    const rawItems: any[] = data.items || [];

    const videos: YouTubeVideo[] = rawItems
      .filter((item) => item.id?.videoId && item.snippet)
      .map((item) => {
        const snippet = item.snippet;
        const thumbnails = snippet.thumbnails || {};
        const bestThumb =
          thumbnails.high?.url ||
          thumbnails.medium?.url ||
          thumbnails.default?.url ||
          `https://img.youtube.com/vi/${item.id.videoId}/hqdefault.jpg`;

        return {
          id: item.id.videoId,
          title: decodeHtmlEntities(snippet.title || 'Untitled Video'),
          description: decodeHtmlEntities(snippet.description || ''),
          channelTitle: decodeHtmlEntities(snippet.channelTitle || 'Unknown Channel'),
          publishedAt: snippet.publishedAt || '',
          thumbnailUrl: bestThumb,
        };
      });

    const result: YouTubeSearchResult = {
      videos,
      nextPageToken: data.nextPageToken,
    };

    // Cache successful search
    if (videos.length > 0) {
      memoryCache.set(cacheKey, { timestamp: Date.now(), result });
      AsyncStorage.setItem(
        `${STORAGE_CACHE_PREFIX}${cacheKey}`,
        JSON.stringify({ timestamp: Date.now(), result })
      ).catch(() => {});
    }

    return result;
  } catch (error: any) {
    console.warn('YouTube search request failed:', error);
    return { videos: [], error: error?.message || 'NETWORK_ERROR' };
  }
}
