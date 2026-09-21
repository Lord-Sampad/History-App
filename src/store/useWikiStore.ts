import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WikiArticleCache {
  title: string;
  content: string; // HTML string from mobile-sections API
  timestamp: number;
}

interface WikiStoreState {
  cache: Record<string, WikiArticleCache>;
  recentPages: string[];
  addArticleToCache: (title: string, content: string) => void;
  getArticleFromCache: (title: string) => WikiArticleCache | undefined;
}

export const useWikiStore = create<WikiStoreState>()(
  persist(
    (set, get) => ({
      cache: {},
      recentPages: [],
      addArticleToCache: (title, content) => {
        set((state) => {
          // Keep up to 25 recent pages for the history view, newest at the top
          const newRecentPages = [title, ...state.recentPages.filter((t) => t !== title)].slice(0, 25);
          
          // Add the new article
          const newCache = { 
            ...state.cache, 
            [title]: { title, content, timestamp: Date.now() } 
          };
          
          // Cap the raw HTML in-memory cache to 20 articles
          const cacheKeys = Object.keys(newCache);
          if (cacheKeys.length > 20) {
            // Sort keys by timestamp (oldest first)
            cacheKeys.sort((a, b) => newCache[a].timestamp - newCache[b].timestamp);
            // Delete the oldest keys until we are at the limit
            while (cacheKeys.length > 20) {
              const oldestKey = cacheKeys.shift();
              if (oldestKey) delete newCache[oldestKey];
            }
          }

          return {
            cache: newCache,
            recentPages: newRecentPages,
          };
        });
      },
      getArticleFromCache: (title) => {
        return get().cache[title];
      },
    }),
    {
      name: 'wiki-store',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist recentPages to AsyncStorage/localStorage to prevent QuotaExceededError
      // The massive HTML cache remains in-memory only.
      partialize: (state) => ({ recentPages: state.recentPages }),
    }
  )
);
