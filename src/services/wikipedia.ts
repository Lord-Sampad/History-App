import AsyncStorage from '@react-native-async-storage/async-storage';

export interface WikiPage {
  titles: { normalized: string; canonical: string };
  extract: string;
  thumbnail?: { source: string; width: number; height: number };
  originalimage?: { source: string; width: number; height: number };
}

export interface WikiEventRaw {
  year: number;
  text: string;
  pages: WikiPage[];
}

export type Era = 'ancient' | 'medieval' | 'modern';

export interface EventItem {
  id: string;
  year: number;
  text: string;
  image: string | null;
  title: string | null;
  extract: string | null;
  type: 'event' | 'birth' | 'death';
  era?: Era;
}

export interface OnThisDayData {
  events: EventItem[];
  births: EventItem[];
  deaths: EventItem[];
}

const getEra = (year: number): Era => {
  if (year < 476) return 'ancient';
  if (year <= 1500) return 'medieval';
  return 'modern';
};

// In-memory cache for instant tab transitions
const memoryCache = new Map<string, OnThisDayData>();

export async function getOnThisDay(month: number, day: number): Promise<OnThisDayData> {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const cacheKey = `@onthisday_v4_${mm}_${dd}`; // v4: normalized URLs & raster thumbnail fallbacks

  // 1. Instant in-memory check (0ms)
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey)!;
  }

  // 2. Disk storage check
  try {
    const cachedData = await AsyncStorage.getItem(cacheKey);
    if (cachedData) {
      const parsed: OnThisDayData = JSON.parse(cachedData);
      memoryCache.set(cacheKey, parsed);
      return parsed;
    }
  } catch (error) {
    console.error('Error reading cache:', error);
  }

  // 3. Network fetch
  const res = await fetch(
    `https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/${mm}/${dd}`,
    {
      headers: {
        'User-Agent': 'HistoryApp/1.0 (dev@example.com)'
      }
    }
  );

  if (!res.ok) {
    throw new Error('Failed to fetch events from Wikipedia');
  }

  const data = await res.json();

  // Deterministic ID generation: uses type + year + index to prevent reconciliation thrashing
  const mapToEventItem = (raw: WikiEventRaw, type: 'event' | 'birth' | 'death', index: number): EventItem => {
    const primaryPageWithImage = raw.pages?.find(p => p.thumbnail?.source || p.originalimage?.source);
    const rawImage = (() => {
      const thumb = primaryPageWithImage?.thumbnail?.source;
      const orig = primaryPageWithImage?.originalimage?.source;
      // If original is an SVG, prefer the rendered PNG thumbnail from Wikimedia
      if (orig && orig.toLowerCase().endsWith('.svg') && thumb) {
        return thumb;
      }
      return thumb || orig || null;
    })();

    const normalizedImage = rawImage
      ? (rawImage.startsWith('//') ? `https:${rawImage}` : rawImage.replace(/^http:\/\//i, 'https://'))
      : null;

    return {
      id: `${type}-${raw.year}-${index}`,
      year: raw.year,
      text: raw.text,
      image: normalizedImage,
      title: raw.pages?.[0]?.titles?.normalized || null,
      extract: raw.pages?.[0]?.extract || null,
      type,
      era: type === 'event' ? getEra(raw.year) : undefined
    };
  };

  const allEvents = [...(data.selected || []), ...(data.events || [])];
  const uniqueEventsMap = new Map<string, WikiEventRaw>();
  for (const ev of allEvents) {
    if (!uniqueEventsMap.has(ev.text)) {
      uniqueEventsMap.set(ev.text, ev);
    }
  }

  const rawEvents: WikiEventRaw[] = Array.from(uniqueEventsMap.values()).sort((a: WikiEventRaw, b: WikiEventRaw) => b.year - a.year);
  const rawBirths: WikiEventRaw[] = (data.births || []).sort((a: WikiEventRaw, b: WikiEventRaw) => b.year - a.year);
  const rawDeaths: WikiEventRaw[] = (data.deaths || []).sort((a: WikiEventRaw, b: WikiEventRaw) => b.year - a.year);

  const formattedData: OnThisDayData = {
    events: rawEvents.map((e, idx) => mapToEventItem(e, 'event', idx)),
    births: rawBirths.map((e, idx) => mapToEventItem(e, 'birth', idx)),
    deaths: rawDeaths.map((e, idx) => mapToEventItem(e, 'death', idx))
  };

  // Populate memory cache immediately
  memoryCache.set(cacheKey, formattedData);

  // Write to disk in background
  AsyncStorage.setItem(cacheKey, JSON.stringify(formattedData)).catch((err) => {
    console.error('Error saving to cache:', err);
  });

  return formattedData;
}
