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

export async function getOnThisDay(month: number, day: number): Promise<OnThisDayData> {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const cacheKey = `@onthisday_v3_${mm}_${dd}`; // v3 to fetch high-resolution original images

  try {
    const cachedData = await AsyncStorage.getItem(cacheKey);
    if (cachedData) {
      return JSON.parse(cachedData);
    }
  } catch (error) {
    console.error('Error reading cache:', error);
  }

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

  const mapToEventItem = (raw: WikiEventRaw, type: 'event' | 'birth' | 'death'): EventItem => {
    const primaryPageWithImage = raw.pages?.find(p => p.originalimage?.source || p.thumbnail?.source);
    return {
      id: `${type}-${raw.year}-${Math.random().toString(36).substring(7)}`,
      year: raw.year,
      text: raw.text,
      image: primaryPageWithImage?.originalimage?.source || primaryPageWithImage?.thumbnail?.source || null,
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
    events: rawEvents.map(e => mapToEventItem(e, 'event')),
    births: rawBirths.map(e => mapToEventItem(e, 'birth')),
    deaths: rawDeaths.map(e => mapToEventItem(e, 'death'))
  };

  try {
    await AsyncStorage.setItem(cacheKey, JSON.stringify(formattedData));
  } catch (error) {
    console.error('Error saving to cache:', error);
  }

  return formattedData;
}
