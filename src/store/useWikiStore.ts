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
          // Keep up to 25 recent pages, putting the newest at the top
          const newRecentPages = [title, ...state.recentPages.filter((t) => t !== title)].slice(0, 25);
          return {
            cache: {
              ...state.cache,
              [title]: {
                title,
                content,
                timestamp: Date.now(),
              },
            },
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
    }
  )
);
