import * as cheerio from 'cheerio';
import { Platform } from 'react-native';
import { MuseumPainting } from './museumApis';

export const scrapeGoogleImages = async (query: string): Promise<MuseumPainting[]> => {
  try {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&tbm=isch`;
    
    // On the web, we must use a proxy to avoid CORS errors.
    // On native apps, fetch bypasses CORS natively.
    const fetchUrl = Platform.OS === 'web' 
      ? `https://api.allorigins.win/get?url=${encodeURIComponent(searchUrl)}`
      : searchUrl;

    const res = await fetch(fetchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    let html = '';
    if (Platform.OS === 'web') {
      const json = await res.json();
      html = json.contents;
    } else {
      html = await res.text();
    }

    const $ = cheerio.load(html);
    const images: MuseumPainting[] = [];
    
    // Google Images using basic HTML output (or proxy output) puts images in standard img tags.
    $('img').each((i, el) => {
      let src = $(el).attr('src') || $(el).attr('data-src');
      
      // Filter out small Google UI icons and base64 if possible
      if (src && src.startsWith('http') && !src.includes('images/branding')) {
        images.push({
          id: `google-${i}`,
          title: `${query} (Google Image)`,
          imageUrl: src,
          source: 'AI' // Reuse 'AI' or change type? Let's just use 'AI' since it's the tab name.
        });
      }
    });

    // Limit to top 15 results
    return images.slice(0, 15);
  } catch (error) {
    console.warn('Google Image Search error:', error);
    return [];
  }
};
