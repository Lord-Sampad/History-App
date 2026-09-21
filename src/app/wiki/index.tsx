import { MaterialIcons } from '@expo/vector-icons';
import { GoogleGenAI, Schema, Type } from '@google/genai';
import { useNetInfo } from '@react-native-community/netinfo';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CompactCard } from '../../components/cards/CompactCard';
import { PopupDialog } from '../../components/ui/PopupDialog';
import { AnimatedEmptyState } from '../../components/states/AnimatedEmptyState';
import { ErrorPopup } from '../../components/states/ErrorPopup';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { typography } from '../../constants/typography';
import { EventItem } from '../../services/wikipedia';
import { useWikiStore } from '../../store/useWikiStore';

const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export default function WikiSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();
  const recentPages = useWikiStore((state) => state.recentPages);

  const netInfo = useNetInfo();
  const isConnected = netInfo.isConnected ?? true;

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults([]);

    try {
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
        year: '',
        title: item.title,
        text: item.short_description,
        extract: item.short_description,
      }));

      setResults(mappedResults);
    } catch (error) {
      console.error('Gemini Search Error:', error);
      setErrorMessage('Failed to query the archival network. Please check your temporal connection and try again.');
      setErrorVisible(true);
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
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar
        title="WIKIPEDIA SEARCH"
        rightAction={
          <View className="flex-row items-center gap-4 pr-2">
            <TouchableOpacity onPress={() => setShowHistoryModal(true)}>
              <MaterialIcons name="history" size={24} color="var(--color-on-surface-variant)" />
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
            className="flex-1 h-12 bg-surface-container rounded-xl px-4 text-on-surface border border-[rgba(255,255,255,0.07)]"
            style={typography.regular}
            placeholder="Search for concepts..."
            placeholderTextColor="#6b7280"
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
          <View className="flex-1 justify-center items-center">
            <Text className="text-primary" style={typography.medium}>Consulting the Archives...</Text>
          </View>
        ) : (
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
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
              <AnimatedEmptyState
                title="Awaiting Inquiry"
                description="Enter a historical subject, figure, or era into the search field to retrieve detailed records from the archives."
                source={require('../../../assets/images/wiki_idle.jpg')}
              />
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
          {recentPages.length === 0 ? (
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
                className="flex-row items-center py-4 border-b border-[rgba(255,255,255,0.06)]"
                onPress={() => {
                  setShowHistoryModal(false);
                  router.push({ pathname: '/wiki/[title]', params: { title: page } } as any);
                }}
              >
                <MaterialIcons name="history" size={20} color="var(--color-on-surface-variant)" />
                <Text
                  className="text-on-surface ml-4 text-base flex-1"
                  style={typography.medium}
                  numberOfLines={1}
                >
                  {page?.replace(/_/g, ' ')}
                </Text>
                <MaterialIcons name="chevron-right" size={20} color="var(--color-on-surface-variant)" />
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
