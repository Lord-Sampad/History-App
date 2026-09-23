import { searchArtifacts } from './metMuseumService';

export interface MuseumPainting {
  id: string;
  title: string;
  artist?: string;
  date?: string;
  imageUrl: string;
  source: 'Met Museum' | 'Chicago' | 'Rijksmuseum' | 'Wikipedia' | 'AI' | 'Google Images';
}

// In-memory query cache: 10-minute TTL
const museumCache = new Map<string, { timestamp: number; data: MuseumPainting[] }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

async function processSingleRijksmuseumItem(item: { id: string }): Promise<MuseumPainting | null> {
  try {
    const objRes = await fetch(item.id, { headers: { Accept: 'application/json' } });
    if (!objRes.ok) return null;
    const objData = await objRes.json();

    if (!objData.shows || objData.shows.length === 0) return null;

    let title = 'Unknown Title';
    if (objData.identified_by) {
      const titleObj = objData.identified_by.find((i: any) =>
        i.classified_as && i.classified_as.some((c: any) => c.id === 'http://vocab.getty.edu/aat/300404670')
      );
      if (titleObj?.content) {
        title = titleObj.content;
      }
    }

    let date = 'Unknown Date';
    if (objData.produced_by?.timespan?.identified_by?.[0]?.content) {
      date = objData.produced_by.timespan.identified_by[0].content;
    }

    const visRes = await fetch(objData.shows[0].id, { headers: { Accept: 'application/json' } });
    if (!visRes.ok) return null;
    const visData = await visRes.json();
    if (!visData.digitally_shown_by || visData.digitally_shown_by.length === 0) return null;

    const digRes = await fetch(visData.digitally_shown_by[0].id, { headers: { Accept: 'application/json' } });
    if (!digRes.ok) return null;
    const digData = await digRes.json();
    if (!digData.access_point || digData.access_point.length === 0) return null;

    const rawImageUrl = digData.access_point[0].id;
    // Optimize IIIF image URL by requesting 800px width thumbnail instead of multi-megabyte 'max' full master
    const imageUrl = typeof rawImageUrl === 'string'
      ? rawImageUrl.replace('/full/max/', '/full/800,/')
      : rawImageUrl;

    return {
      id: item.id,
      title,
      date,
      imageUrl,
      source: 'Rijksmuseum',
    };
  } catch (e) {
    console.warn(`Failed to process Rijksmuseum item ${item.id}:`, e);
    return null;
  }
}

export const fetchRijksmuseumPaintings = async (query: string): Promise<MuseumPainting[]> => {
  const trimmed = query.trim();
  if (!trimmed) return [];

  try {
    // data.rijksmuseum.nl uses Linked Open Data parameters: 'description' for content keywords/topics/artists,
    // and 'creator' for artist attribution. 'q' is unsupported and triggers HTTP 400.
    let searchRes = await fetch(
      `https://data.rijksmuseum.nl/search/collection?description=${encodeURIComponent(trimmed)}&imageAvailable=true`
    );
    let searchData = searchRes.ok ? await searchRes.json() : null;

    // Fallback: If description yielded no results, attempt search by creator
    if (!searchData?.orderedItems || searchData.orderedItems.length === 0) {
      searchRes = await fetch(
        `https://data.rijksmuseum.nl/search/collection?creator=${encodeURIComponent(trimmed)}&imageAvailable=true`
      );
      if (searchRes.ok) {
        searchData = await searchRes.json();
      }
    }

    if (!searchData?.orderedItems || searchData.orderedItems.length === 0) return [];

    // Process up to 4 items concurrently with Promise.all
    const itemsToProcess = searchData.orderedItems.slice(0, 4);
    const results = await Promise.all(itemsToProcess.map(processSingleRijksmuseumItem));
    return results.filter((p): p is MuseumPainting => p !== null);
  } catch (error) {
    console.warn('Rijksmuseum API error:', error);
    return [];
  }
};

export const fetchMuseumPaintings = async (query: string): Promise<MuseumPainting[]> => {
  const normalizedKey = query.trim().toLowerCase();
  const cached = museumCache.get(normalizedKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const [metResultsRaw, rijksResults] = await Promise.all([
      searchArtifacts(query, 6),
      fetchRijksmuseumPaintings(query)
    ]);
    
    const metResults = metResultsRaw.map((item: any) => ({
      id: `met-${item.objectID}`,
      title: item.title,
      date: item.objectDate,
      imageUrl: item.primaryImageSmall,
      source: 'Met Museum' as const
    }));

    // Interleave the results
    const results: MuseumPainting[] = [];
    const max = Math.max(metResults.length, rijksResults.length);
    for (let i = 0; i < max; i++) {
      if (i < metResults.length) results.push(metResults[i]);
      if (i < rijksResults.length) results.push(rijksResults[i]);
    }
    
    museumCache.set(normalizedKey, { timestamp: Date.now(), data: results });
    return results;
  } catch (error) {
    console.warn('Museum APIs error:', error);
    return [];
  }
};
