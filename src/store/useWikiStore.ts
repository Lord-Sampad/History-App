import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from './useAuthStore';

interface WikiArticleCache {
  title: string;
  content: string; // HTML string from mobile-sections API
  timestamp: number;
}

export interface SavedWikiArticle {
  title: string;
  savedAt: number;
  snippet?: string;
}

interface WikiStoreState {
  cache: Record<string, WikiArticleCache>;
  recentPages: string[];
  savedArticles: SavedWikiArticle[];
  addArticleToCache: (title: string, content: string) => void;
  getArticleFromCache: (title: string) => WikiArticleCache | undefined;
  loadSavedArticles: () => Promise<void>;
  saveArticle: (title: string, content?: string) => Promise<void>;
  unsaveArticle: (title: string) => Promise<void>;
  isArticleSaved: (title: string) => boolean;
}

export const useWikiStore = create<WikiStoreState>()(
  persist(
    (set, get) => ({
      cache: {},
      recentPages: [],
      savedArticles: [],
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
      loadSavedArticles: async () => {
        try {
          const metaStr = await AsyncStorage.getItem('savedWikiArticles_meta');
          if (metaStr) {
            const list = JSON.parse(metaStr);
            if (Array.isArray(list)) {
              set({ savedArticles: list });
              return;
            }
          }
          const legacyStr = await AsyncStorage.getItem('savedWikiArticles');
          if (legacyStr) {
            const legacy = JSON.parse(legacyStr);
            if (Array.isArray(legacy)) {
              const list = legacy.map((a: any) => ({
                title: a.title,
                savedAt: a.savedAt || Date.now(),
              }));
              set({ savedArticles: list });
            }
          }
        } catch (err) {
          console.warn('Failed to load saved wiki articles:', err);
        }
      },
      saveArticle: async (title, content) => {
        try {
          const current = get().savedArticles;
          if (current.some((a) => a.title === title)) return;

          let snippet: string | undefined;
          if (content) {
            snippet = content.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim().slice(0, 160);
          }

          const updated = [{ title, savedAt: Date.now(), snippet }, ...current];
          set({ savedArticles: updated });
          await AsyncStorage.setItem('savedWikiArticles_meta', JSON.stringify(updated));
          if (content) {
            await AsyncStorage.setItem(`@wiki_article_content_${title}`, content);
          }
          useAuthStore.getState().refreshMetrics?.();
        } catch (err) {
          console.error('Failed to save article:', err);
        }
      },
      unsaveArticle: async (title) => {
        try {
          const current = get().savedArticles;
          const updated = current.filter((a) => a.title !== title);
          set({ savedArticles: updated });
          await AsyncStorage.setItem('savedWikiArticles_meta', JSON.stringify(updated));
          await AsyncStorage.removeItem(`@wiki_article_content_${title}`);
          useAuthStore.getState().refreshMetrics?.();
        } catch (err) {
          console.error('Failed to unsave article:', err);
        }
      },
      isArticleSaved: (title) => {
        return get().savedArticles.some((a) => a.title === title);
      },
    }),
    {
      name: 'wiki-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ 
        recentPages: state.recentPages,
        savedArticles: state.savedArticles,
      }),
      onRehydrateStorage: () => (state) => {
        state?.loadSavedArticles?.();
      },
    }
  )
);
