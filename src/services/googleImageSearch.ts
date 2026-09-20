export const searchGoogleImages = async (query: string): Promise<string[]> => {
  try {
    const response = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=12&piprop=thumbnail&pithumbsize=800&origin=*`
    );
    
    if (!response.ok) {
      throw new Error(`Wikimedia API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.query && data.query.pages) {
      const urls: string[] = Object.values(data.query.pages)
        .map((page: any) => page.thumbnail?.source)
        .filter(Boolean);
      
      return urls;
    }
    
    return [];
  } catch (error) {
    console.error("Wikimedia image search failed:", error);
    return [];
  }
};

