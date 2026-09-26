import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://collectionapi.metmuseum.org/public/collection/v1';
const CACHE_PREFIX = '@met_artifact_cache_';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface MetArtifact {
  objectID: number;
  title: string;
  primaryImageSmall: string;
  objectDate: string;
}

const memoryCache = new Map<string, { timestamp: number; data: MetArtifact | null }>();

export const fetchArtifact = async (eraKeyword: string): Promise<MetArtifact | null> => {
  const trimmed = eraKeyword.trim();
  if (!trimmed) return null;

  const cacheKey = trimmed.toLowerCase();

  // 1. Instant in-memory check
  const memoryHit = memoryCache.get(cacheKey);
  if (memoryHit && Date.now() - memoryHit.timestamp < CACHE_TTL_MS) {
    return memoryHit.data;
  }

  // 2. Persistent disk check
  try {
    const diskData = await AsyncStorage.getItem(`${CACHE_PREFIX}${cacheKey}`);
    if (diskData) {
      const parsed = JSON.parse(diskData);
      if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
        memoryCache.set(cacheKey, { timestamp: parsed.timestamp, data: parsed.data });
        return parsed.data;
      }
    }
  } catch (err) {
    console.warn('Error reading Met artifact cache:', err);
  }

  // 3. Network fetch
  try {
    const searchRes = await fetch(`${BASE_URL}/search?q=${encodeURIComponent(trimmed)}&hasImages=true`);
    const searchData = await searchRes.json();

    if (searchData.total > 0 && searchData.objectIDs && searchData.objectIDs.length > 0) {
      const objectID = searchData.objectIDs[0];
      const objectRes = await fetch(`${BASE_URL}/objects/${objectID}`);
      const objectData = await objectRes.json();

      if (objectData.primaryImageSmall) {
        const artifact: MetArtifact = {
          objectID: objectData.objectID,
          title: objectData.title,
          primaryImageSmall: objectData.primaryImageSmall,
          objectDate: objectData.objectDate,
        };

        memoryCache.set(cacheKey, { timestamp: Date.now(), data: artifact });
        AsyncStorage.setItem(
          `${CACHE_PREFIX}${cacheKey}`,
          JSON.stringify({ timestamp: Date.now(), data: artifact })
        ).catch(() => {});
        return artifact;
      }
    }

    memoryCache.set(cacheKey, { timestamp: Date.now(), data: null });
    return null;
  } catch (error) {
    console.error('Failed to fetch from Met Museum API:', error);
    return null;
  }
};
