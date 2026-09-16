import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import RenderHtml, { RenderHTMLProps } from 'react-native-render-html';
import { BottomNavBar } from '../../components/BottomNavBar';
import { TopAppBar } from '../../components/TopAppBar';
import { useWikiStore } from '../../store/useWikiStore';

export default function WikiArticle() {
  const { title } = useLocalSearchParams<{ title: string }>();
  const router = useRouter();
  const { width } = useWindowDimensions();

  const addArticleToCache = useWikiStore((state) => state.addArticleToCache);
  const getArticleFromCache = useWikiStore((state) => state.getArticleFromCache);

  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (!title) return;

    const fetchArticle = async () => {
      setLoading(true);
      setError(null);

      // Check local storage for saved state
      try {
        const savedArticlesStr = await AsyncStorage.getItem('savedWikiArticles');
        if (savedArticlesStr) {
          const savedArticles = JSON.parse(savedArticlesStr);
          if (savedArticles.find((a: any) => a.title === title)) {
            setIsSaved(true);
          }
        }
      } catch (e) {
        console.error('Failed to read local storage', e);
      }

      // Check cache first
      const cached = getArticleFromCache(title);
      if (cached) {
        setContent(cached.content);
        setLoading(false);
        return;
      }

      try {
        // Wikipedia API expects underscores instead of spaces
        const formattedTitle = title.replace(/ /g, '_');

        // Fallback to Wikipedia action=parse API
        const response = await fetch(
          `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(formattedTitle)}&format=json&prop=text&mobileformat=1&origin=*`,
          {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Linux; Android 13; SM-G998B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Mobile Safari/537.36',
              'Accept': 'application/json, text/plain, */*',
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch article');
        }

        const data = await response.json();

        if (data.error) {
          throw new Error(data.error.info || 'Failed to fetch article');
        }

        // Extract HTML from the parsed text
        const htmlContent = data.parse.text['*'];

        setContent(htmlContent);
        addArticleToCache(title, htmlContent);
      } catch (err) {
        console.error(err);
        setError('Failed to load article.');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [title]);

  const handleLinkPress: RenderHTMLProps['renderersProps'] = {
    a: {
      onPress: async (_, href) => {
        if (!href) return;

        if (href.startsWith('/wiki/') || href.startsWith('./')) {
          // Internal link interception
          const extractedTitle = href.replace('/wiki/', '').replace('./', '').split('#')[0];
          if (extractedTitle) {
            router.push({ pathname: '/wiki/[title]', params: { title: extractedTitle } } as any);
          }
        } else {
          // External link
          try {
            await WebBrowser.openBrowserAsync(
              href.startsWith('//') ? `https:${href}` : href
            );
          } catch (e) {
            console.error('Failed to open link', e);
          }
        }
      }
    }
  };

  const handleSave = async () => {
    if (!title || !content) return;
    try {
      // Very basic local storage saving logic for now
      const savedArticlesStr = await AsyncStorage.getItem('savedWikiArticles');
      let savedArticles = [];
      if (savedArticlesStr) {
        savedArticles = JSON.parse(savedArticlesStr);
      }

      const exists = savedArticles.find((a: any) => a.title === title);
      if (!exists) {
        savedArticles.push({ title, content, savedAt: Date.now() });
        await AsyncStorage.setItem('savedWikiArticles', JSON.stringify(savedArticles));
        setIsSaved(true);
        // Optionally show a toast here in the future
      }
    } catch (e) {
      console.error('Failed to save article', e);
    }
  };

  return (
    <Animated.View
      className="flex-1 bg-surface-container-low"
      entering={SlideInRight.duration(300).springify()}
      exiting={SlideOutRight.duration(200)}
    >
      <TopAppBar
        title={title?.replace(/_/g, ' ') || 'ARTICLE'}
        rightAction={
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="p-2 mr-2">
              <Text className="text-primary text-sm" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave} className="p-2" disabled={loading || !content || isSaved}>
              <Text
                className={`text-sm ${isSaved ? 'text-primary/50' : 'text-primary'}`}
                style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
              >
                {isSaved ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        }
      />

      {loading ? (
        <Text>umm</Text>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-error text-center text-lg mb-4" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>
            {error}
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-surface-container px-6 py-3 rounded border border-button-border"
          >
            <Text className="text-primary" style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
          {content && (
            <RenderHtml
              contentWidth={width - 32} // 32 is px-4 (16 * 2) padding
              source={{ html: content }}
              renderersProps={handleLinkPress}
              tagsStyles={{
                body: { color: '#e5e7eb', fontFamily: 'PlusJakartaSans_400Regular', fontSize: 15, lineHeight: 24 },
                p: { marginBottom: 16 },
                h2: { color: '#ffffff', fontFamily: 'PlayfairDisplay_600SemiBold', fontSize: 22, marginTop: 24, marginBottom: 12 },
                h3: { color: '#ffffff', fontFamily: 'PlayfairDisplay_500Medium', fontSize: 18, marginTop: 16, marginBottom: 8 },
                a: { color: '#FF8C42', textDecorationLine: 'none' }, // Using primary color
                b: { fontFamily: 'PlusJakartaSans_600SemiBold' },
                strong: { fontFamily: 'PlusJakartaSans_600SemiBold' },
                i: { fontStyle: 'italic' },
                em: { fontStyle: 'italic' },
                ul: { marginLeft: 16 },
                ol: { marginLeft: 16 },
                li: { marginBottom: 8 }
              }}
            />
          )}
          <View className="h-[100px]" />
        </ScrollView>
      )}

      <BottomNavBar
        activeTab="wiki"
        onTabPress={(t) => {
          if (t !== 'wiki') {
            router.push('/');
          }
        }}
      />
    </Animated.View>
  );
}
