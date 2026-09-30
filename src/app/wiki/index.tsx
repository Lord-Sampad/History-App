import { MaterialIcons } from '@expo/vector-icons';
import { GoogleGenAI, Schema, Type } from '@google/genai';
import { useNetInfo } from '@react-native-community/netinfo';
import { useRouter, useFocusEffect } from 'expo-router';
import { useState, useCallback } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CompactCard } from '../../components/cards/CompactCard';
import { PopupDialog } from '../../components/ui/PopupDialog';
import { AnimatedEmptyState } from '../../components/states/AnimatedEmptyState';
import { SearchingLoadingState } from '../../components/states/SearchingLoadingState';
import { ErrorPopup } from '../../components/states/ErrorPopup';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { typography } from '../../constants/typography';
import { EventItem } from '../../services/wikipedia';
import { useWikiStore } from '../../store/useWikiStore';
import { useTheme } from '../../context/ThemeContext';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

// In-memory query cache for Wikipedia searches: 15-minute TTL
const wikiSearchCache = new Map<string, { timestamp: number; data: EventItem[] }>();
const CACHE_TTL_MS = 15 * 60 * 1000;

async function searchWikipediaDirect(searchQuery: string): Promise<EventItem[]> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchQuery)}&gsrlimit=12&prop=pageimages|extracts&exintro=1&explaintext=1&piprop=thumbnail&pithumbsize=400&format=json&origin=*`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'HistoryApp/1.0 (dev@example.com)',
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data?.query?.pages) return [];

    const pages = Object.values(data.query.pages) as any[];
    pages.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

    return pages.map((p) => ({
      id: String(p.pageid || p.title),
      year: 0,
      title: p.title,
      text: p.extract || p.title,
      extract: p.extract || null,
      image: p.thumbnail?.source || null,
      type: 'event' as const,
    }));
  } catch (error) {
    console.warn('Wikipedia direct search failed:', error);
    return [];
  }
}

export default function WikiSearch() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();
  const recentPages = useWikiStore((state) => state.recentPages);
  const savedArticles = useWikiStore((state) => state.savedArticles);
  const loadSavedArticles = useWikiStore((state) => state.loadSavedArticles);

  useFocusEffect(
    useCallback(() => {
      loadSavedArticles();
    }, [loadSavedArticles])
  );

  const netInfo = useNetInfo();
  const isConnected = netInfo.isConnected ?? true;

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const normalizedKey = trimmed.toLowerCase();
    const cached = wikiSearchCache.get(normalizedKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      setResults(cached.data);
      return;
    }

    setLoading(true);
    setResults([]);

    try {
      // 1. Direct Wikipedia Search API (instant, 100% reliable, zero API key required, full CORS support)
      const wikiResults = await searchWikipediaDirect(trimmed);
      if (wikiResults.length > 0) {
        wikiSearchCache.set(normalizedKey, { timestamp: Date.now(), data: wikiResults });
        setResults(wikiResults);
        setLoading(false);
        return;
      }

      // 2. Intelligent AI query resolution if direct keyword search yielded 0 results
      const ai = getGeminiClient();
      if (ai) {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `Act as a Wikipedia retrieval agent. Find Wikipedia articles relevant to the query: "${query}". Return the results as a JSON array of objects, where each object has exactly these keys: title (the Wikipedia article title), short_description (a brief summary), and wikipedia_url. Return ONLY the raw JSON array.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  short_description: { type: Type.STRING },
                  wikipedia_url: { type: Type.STRING },
                },
                required: ['title', 'short_description', 'wikipedia_url'],
              },
            } as Schema,
          },
        });

        const text = response.text || '[]';
        let parsedResults = [];
        try {
          parsedResults = JSON.parse(text);
        } catch (e) {
          console.error('Failed to parse JSON', e);
        }

        const mappedResults: EventItem[] = parsedResults.map((item: any) => ({
          id: item.title,
          year: 0,
          title: item.title,
          text: item.short_description,
          extract: item.short_description,
          image: null,
          type: 'event' as const,
        }));

        if (mappedResults.length > 0) {
          wikiSearchCache.set(normalizedKey, { timestamp: Date.now(), data: mappedResults });
          setResults(mappedResults);
          setLoading(false);
          return;
        }
      }

      setResults([]);
    } catch (error) {
      console.warn('Search error, attempting direct fallback:', error);
      const fallback = await searchWikipediaDirect(trimmed);
      if (fallback.length > 0) {
        setResults(fallback);
      } else {
        setErrorMessage('Failed to query the archival network. Please check your temporal connection and try again.');
        setErrorVisible(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenArticle = (item: EventItem) => {
    if (item.title) {
      router.push({ pathname: '/wiki/[title]', params: { title: item.title } } as any);
    }
  };

  const showEmptyIdle = !loading && results.length === 0 && query.trim() === '';
  const showNoResults = !loading && results.length === 0 && query.trim() !== '';

  return (
    <View className="flex-1 bg-transparent">
      <TopAppBar
        title="WIKIPEDIA SEARCH"
        rightAction={
          <View className="flex-row items-center gap-4 pr-2">
            <TouchableOpacity onPress={() => setShowHistoryModal(true)}>
              <MaterialIcons name="history" size={24} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
            <MaterialIcons
              name={isConnected ? 'wifi' : 'wifi-off'}
              size={22}
              color={isConnected ? '#10b981' : '#ef4444'}
            />
          </View>
        }
      />

      <View className="flex-1 px-4 pt-6">
        {/* Search bar */}
        <View className="flex-row items-center mb-6 gap-3">
          <TextInput
            className="flex-1 h-12 bg-surface-container rounded-xl px-4 text-on-surface border border-outline"
            style={typography.regular}
            placeholder="Search for concepts..."
            placeholderTextColor={colors.onSurfaceSubtle}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity
            onPress={handleSearch}
            className="bg-primary h-12 px-5 rounded-xl justify-center items-center"
            disabled={loading}
          >
            <Text className="text-on-primary" style={typography.semiBold}>
              {loading ? '...' : 'Search'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content area */}
        {loading ? (
          <SearchingLoadingState
            title="Consulting the Archives..."
            subtitle="Retrieving historical codices and encyclopedic records..."
          />
        ) : (
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
            {results.map((item, index) => (
              <CompactCard
                key={`${item.id}-${index}`}
                item={item}
                onReadMore={handleOpenArticle}
                buttonText="Visit"
              />
            ))}
            {showNoResults && (
              <AnimatedEmptyState
                title="No Matching Records"
                description={`The archival index contains no scrolls matching "${query}". Try a different keyword or explore our suggested topics.`}
                source={require('../../../assets/images/wiki_idle.jpg')}
                actionLabel="Clear Search"
                onAction={() => {
                  setQuery('');
                  setResults([]);
                }}
                icon="clear"
              />
            )}
            {showEmptyIdle && (
              (savedArticles && savedArticles.length > 0) ? (
                <View className="mb-4">
                  <View className="flex-row items-center justify-between mb-3 px-1">
                    <View className="flex-row items-center gap-2">
                      <MaterialIcons name="bookmark" size={18} color={colors.primary} />
                      <Text className="text-xs uppercase tracking-wider text-primary font-semibold">
                        Saved Codices ({savedArticles.length})
                      </Text>
                    </View>
                  </View>

                  {savedArticles.map((article, index) => {
                    const articleTitle = article?.title || 'Untitled Codex';
                    const item: EventItem = {
                      id: `saved-wiki-${articleTitle}-${index}`,
                      year: article?.savedAt ? (new Date(article.savedAt).getFullYear() || 0) : 0,
                      title: articleTitle.replace(/_/g, ' '),
                      text: article?.snippet || `Archived codex for ${articleTitle.replace(/_/g, ' ')}. Tap to open and study the full record.`,
                      extract: article?.snippet || null,
                      image: null,
                      type: 'event',
                    };

                    return (
                      <CompactCard
                        key={`${articleTitle}-${index}`}
                        item={item}
                        onReadMore={() => handleOpenArticle({ title: articleTitle } as any)}
                        buttonText="Read"
                      />
                    );
                  })}
                </View>
              ) : (
                <AnimatedEmptyState
                  title="Awaiting Inquiry"
                  description="Enter a historical subject, figure, or era into the search field to retrieve detailed records from the archives."
                  source={require('../../../assets/images/wiki_idle.jpg')}
                />
              )
            )}
          </ScrollView>
        )}
      </View>

      {/* History popup dialog */}
      <PopupDialog
        visible={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
      >
        <View className="flex-row justify-center items-center mb-5">
          <Text className="text-xl text-on-surface" style={typography.serif}>
            Recent Pages
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} className="max-h-[60vh]">
          {!recentPages || recentPages.length === 0 ? (
            <Text
              className="text-on-surface-variant text-center mt-10"
              style={typography.regular}
            >
              No recent wiki pages found.
            </Text>
          ) : (
            recentPages.map((page, index) => (
              <TouchableOpacity
                key={`${page}-${index}`}
                className="flex-row items-center py-4 border-b border-outline"
                onPress={() => {
                  setShowHistoryModal(false);
                  router.push({ pathname: '/wiki/[title]', params: { title: page } } as any);
                }}
              >
                <MaterialIcons name="history" size={20} color={colors.onSurfaceVariant} />
                <Text
                  className="text-on-surface ml-4 text-base flex-1"
                  style={typography.medium}
                  numberOfLines={1}
                >
                  {page?.replace(/_/g, ' ')}
                </Text>
                <MaterialIcons name="chevron-right" size={20} color={colors.onSurfaceVariant} />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </PopupDialog>

      <ErrorPopup
        visible={errorVisible}
        message={errorMessage}
        onClose={() => setErrorVisible(false)}
        onRetry={handleSearch}
      />
    </View>
  );
}
