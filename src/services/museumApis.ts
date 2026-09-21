import { searchArtifacts } from './metMuseumService';

export interface MuseumPainting {
  id: string;
  title: string;
  artist?: string;
  date?: string;
  imageUrl: string;
  source: 'Met Museum' | 'Chicago' | 'Rijksmuseum' | 'Wikipedia' | 'AI' | 'Google Images';
}

export const fetchRijksmuseumPaintings = async (query: string): Promise<MuseumPainting[]> => {
  try {
    // 1. Search for objects with images
    const searchRes = await fetch(`https://data.rijksmuseum.nl/search/collection?q=${encodeURIComponent(query)}&imageAvailable=true`);
    const searchData = await searchRes.json();

    if (!searchData.orderedItems) return [];

    // Process up to 4 items to avoid long wait times
    const itemsToProcess = searchData.orderedItems.slice(0, 4);
    const results: MuseumPainting[] = [];

    for (const item of itemsToProcess) {
      try {
        // 2. Fetch the HumanMadeObject definition
        const objRes = await fetch(item.id, { headers: { 'Accept': 'application/json' } });
        const objData = await objRes.json();
        
        if (!objData.shows || objData.shows.length === 0) continue;
        
        // Extract title (usually classified as http://vocab.getty.edu/aat/300404670)
        let title = 'Unknown Title';
        if (objData.identified_by) {
          const titleObj = objData.identified_by.find((i: any) => 
            i.classified_as && i.classified_as.some((c: any) => c.id === 'http://vocab.getty.edu/aat/300404670')
          );
          if (titleObj && titleObj.content) {
            title = titleObj.content;
          }
        }

        // Extract date if available
        let date = 'Unknown Date';
        if (objData.produced_by && objData.produced_by.timespan && objData.produced_by.timespan.identified_by) {
           date = objData.produced_by.timespan.identified_by[0]?.content || date;
        }

        // 3. Fetch VisualItem
        const visRes = await fetch(objData.shows[0].id, { headers: { 'Accept': 'application/json' } });
        const visData = await visRes.json();
        if (!visData.digitally_shown_by || visData.digitally_shown_by.length === 0) continue;

        // 4. Fetch DigitalObject
        const digRes = await fetch(visData.digitally_shown_by[0].id, { headers: { 'Accept': 'application/json' } });
        const digData = await digRes.json();
        if (!digData.access_point || digData.access_point.length === 0) continue;

        // Extract IIIF image URL
        const imageUrl = digData.access_point[0].id;

        results.push({
          id: item.id,
          title,
          date,
          imageUrl,
          source: 'Rijksmuseum'
        });
      } catch (e) {
        console.warn(`Failed to process Rijksmuseum item ${item.id}:`, e);
      }
    }

    return results;
  } catch (error) {
    console.warn('Rijksmuseum API error:', error);
    return [];
  }
};

export const fetchMuseumPaintings = async (query: string): Promise<MuseumPainting[]> => {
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
    
    return results;
  } catch (error) {
    console.warn('Museum APIs error:', error);
    return [];
  }
};
