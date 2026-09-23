import { MuseumPainting } from './museumApis';

export const searchGoogleImages = async (query: string): Promise<MuseumPainting[]> => {
  try {
    const response = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=16&piprop=thumbnail&pithumbsize=800&origin=*`,
      {
        headers: {
          'User-Agent': 'HistoryApp/1.0 (dev@example.com)'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Wikimedia API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.query && data.query.pages) {
      const items: MuseumPainting[] = (Object.values(data.query.pages) as any[])
        .filter((page: any) => page.thumbnail?.source)
        .map((page: any) => ({
          id: `wiki-img-${page.pageid}`,
          title: page.title,
          imageUrl: page.thumbnail.source,
          source: 'Wikipedia' as const,
        }));
      
      return items;
    }
    
    return [];
  } catch (error) {
    console.error('Wikimedia image search failed:', error);
    return [];
  }
};
