import { MaterialIcons } from '@expo/vector-icons';
import { GoogleGenAI, Schema, Type } from '@google/genai';
import { useNetInfo } from '@react-native-community/netinfo';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { BottomNavBar } from '../../components/BottomNavBar';
import { CompactCard } from '../../components/CompactCard';
import { TopAppBar } from '../../components/TopAppBar';
import { EventItem } from '../../services/wikipedia';
import { useWikiStore } from '../../store/useWikiStore';

const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export default function WikiSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const router = useRouter();
  const recentPages = useWikiStore((state) => state.recentPages);

  const netInfo = useNetInfo();
  const isConnected = netInfo.isConnected ?? true;

  const pulseScale = useSharedValue(1);
  React.useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseScale.value }],
    };
  });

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

      // Map it to EventItem shape for CompactCard
      const mappedResults: EventItem[] = parsedResults.map((item: any) => ({
        id: item.title,
        year: '',
        title: item.title,
        text: item.short_description,
        extract: item.short_description,
        pages: [{
          pageid: 0,
          title: item.title,
          extract: item.short_description,
          thumbnail: { source: '' }
        }]
      }));

      setResults(mappedResults);
    } catch (error) {
      console.error('Gemini Search Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenArticle = (item: EventItem) => {
    if (item.title) {
      router.push({ pathname: '/wiki/[title]', params: { title: item.title } } as any);
    }
  };

  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar
        title="WIKIPEDIA SEARCH"
        rightAction={
          <View className="flex-row items-center gap-4 pr-2">
            <TouchableOpacity onPress={() => setShowHistoryModal(true)}>
              <MaterialIcons name="history" size={24} color="var(--color-on-surface-variant)" />
            </TouchableOpacity>
            <View className="justify-center items-center">
              <MaterialIcons name={isConnected ? "wifi" : "wifi-off"} size={22} color={isConnected ? "#10b981" : "#ef4444"} />
            </View>
          </View>
        }
      />

      <View className="flex-1 px-4 pt-6">
        <View className="flex-row items-center mb-6">
          <TextInput
            className="flex-1 h-12 bg-surface-container rounded-lg px-4 text-on-surface mr-3 border border-surface-container-low-border"
            style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
            placeholder="Search for concepts..."
            placeholderTextColor="#9ca3af"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity
            onPress={handleSearch}
            className="bg-primary h-12 px-6 rounded-lg justify-center items-center"
            disabled={loading}
          >
            <Text className="text-on-primary" style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}>
              {loading ? 'Searching...' : 'Search'}
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View className="flex-1 justify-center items-center mt-32">
            <Animated.View style={animatedStyle}>
              <Image
                source={require('../../components/animations/searching.svg')}
                style={{ width: 250, height: 250 }}
                contentFit="contain"
              />
            </Animated.View>
            <Text className="text-center text-on-surface mt-6 text-base tracking-widest" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>
              SEARCHING...
            </Text>
          </View>
        ) : (
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {results.map((item, index) => (
              <CompactCard
                key={`${item.id}-${index}`}
                item={item}
                onReadMore={handleOpenArticle}
                buttonText="Visit"
              />
            ))}
            {results.length === 0 && query.trim() !== '' && !loading && (
              <View className="flex-1 justify-center items-center mt-32">
                <Animated.View style={animatedStyle}>
                  <Image
                    source={require('../../components/animations/no-wiki.svg')}
                    style={{ width: 200, height: 200 }}
                    contentFit="contain"
                  />
                </Animated.View>
                <Text className="text-center text-on-surface mt-6 text-base tracking-widest" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>
                  WAITING FOR USER
                </Text>
              </View>
            )}
            {results.length === 0 && query.trim() === '' && !loading && (
              <View className="flex-1 justify-center items-center mt-32">
                <Animated.View style={animatedStyle}>
                  <Image
                    source={require('../../components/animations/no-wiki.svg')}
                    style={{ width: 200, height: 200 }}
                    contentFit="contain"
                  />
                </Animated.View>
                <Text className="text-center text-on-surface mt-6 text-base tracking-widest" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>
                  DISCOVER WIKIPEDIA
                </Text>
              </View>
            )}
          </ScrollView>
        )}
      </View>
      <BottomNavBar
        activeTab="wiki"
        onTabPress={(t) => {
          if (t !== 'wiki') {
            router.push('/');
          }
        }}
      />

      <Modal visible={showHistoryModal} transparent animationType="slide">
        <View className="flex-1 justify-end">
          <View className="bg-surface-container rounded-t-3xl pt-6 px-4 h-3/4">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl text-on-surface" style={{ fontFamily: 'PlayfairDisplay_600SemiBold' }}>Recent Searches</Text>
              <TouchableOpacity onPress={() => setShowHistoryModal(false)}>
                <MaterialIcons name="close" size={24} color="var(--color-on-surface)" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {recentPages.length === 0 ? (
                <Text className="text-on-surface-variant text-center mt-10" style={{ fontFamily: 'PlusJakartaSans_400Regular' }}>
                  No recent wiki pages found.
                </Text>
              ) : (
                recentPages.map((page, index) => (
                  <TouchableOpacity
                    key={`${page}-${index}`}
                    className="flex-row items-center py-4 border-b border-surface-container-low-border"
                    onPress={() => {
                      setShowHistoryModal(false);
                      router.push({ pathname: '/wiki/[title]', params: { title: page } } as any);
                    }}
                  >
                    <MaterialIcons name="history" size={20} color="var(--color-on-surface-variant)" />
                    <Text className="text-on-surface ml-4 text-base flex-1" style={{ fontFamily: 'PlusJakartaSans_500Medium' }} numberOfLines={1}>
                      {page?.replace(/_/g, ' ')}
                    </Text>
                    <MaterialIcons name="chevron-right" size={20} color="var(--color-on-surface-variant)" />
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
