import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { VideoCard } from '../../components/cards/VideoCard';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { VideoPlayerModal } from '../../components/media/VideoPlayerModal';
import { AnimatedEmptyState as EmptyState } from '../../components/states/AnimatedEmptyState';
import { SearchingLoadingState } from '../../components/states/SearchingLoadingState';
import { typography } from '../../constants/typography';
import {
  searchYouTubeVideos,
  YouTubeVideo,
} from '../../services/youtubeService';

export default function VideosSearch() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; query?: string }>();
  const initialQuery = (params.q || params.query || '').trim();
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<YouTubeVideo[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const lastExecutedQueryRef = useRef<string>('');

  const executeSearch = async (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    lastExecutedQueryRef.current = trimmed;
    setLoading(true);
    setHasSearched(true);
    setErrorMessage(null);

    const res = await searchYouTubeVideos(trimmed);

    if (res.error === 'NO_API_KEY') {
      setErrorMessage('YouTube Data API key is missing. Please ensure EXPO_PUBLIC_YOUTUBE_API_KEY is configured in .env.local.');
      setResults([]);
    } else if (res.error === 'QUOTA_EXCEEDED') {
      setErrorMessage('YouTube daily API quota has been reached. Please try again tomorrow.');
      setResults([]);
    } else if (res.error) {
      setErrorMessage(res.error);
      setResults([]);
    } else {
      setResults(res.videos);
    }

    setLoading(false);
  };

  useEffect(() => {
    const target = (params.q || params.query || '').trim();
    if (target && target !== lastExecutedQueryRef.current) {
      setQuery(target);
      executeSearch(target);
    }
  }, [params.q, params.query]);

  return (
    <View className="flex-1 bg-transparent">
      <TopAppBar
        title="VIDEO ARCHIVES"
        leftIcon={
          <TouchableOpacity
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/archive');
              }
            }}
            className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
          >
            <MaterialIcons name="arrow-back" size={20} color="var(--color-primary)" />
          </TouchableOpacity>
        }
      />

      <View className="px-4 pt-4 pb-2">
        {/* Title Header with Switcher */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-xl text-primary" style={typography.serif}>
            Historical Broadcasts
          </Text>

          <View className="flex-row items-center gap-1.5">
            <TouchableOpacity
              onPress={() => router.replace('/archive/images')}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline"
            >
              <MaterialIcons name="photo-library" size={14} color="var(--color-primary)" />
              <Text className="text-primary text-[11px]" style={typography.medium}>
                Images
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.replace('/archive/map')}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline"
            >
              <MaterialIcons name="public" size={14} color="var(--color-primary)" />
              <Text className="text-primary text-[11px]" style={typography.medium}>
                Map
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Input Bar */}
        <View className="flex-row items-center gap-2 bg-surface-container rounded-xl p-2 border border-outline mb-3">
          <MaterialIcons name="search" size={20} color="var(--color-on-surface-variant)" className="ml-2" />
          <TextInput
            className="flex-1 text-on-surface text-base outline-none h-10"
            placeholder="Search documentaries, archival footage..."
            placeholderTextColor="var(--color-on-surface-subtle)"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => executeSearch(query)}
            style={typography.regular as any}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => setQuery('')}
              className="p-2"
            >
              <MaterialIcons name="close" size={16} color="var(--color-on-surface-variant)" />
            </TouchableOpacity>
          )}
        </View>

        {/* Search Action Button */}
        <TouchableOpacity
          onPress={() => executeSearch(query)}
          disabled={loading || !query.trim()}
          className={`w-full flex-row items-center justify-center gap-2 py-3 rounded-xl mb-1 ${loading || !query.trim()
              ? 'bg-surface-container border border-outline opacity-60'
              : 'bg-primary'
            }`}
        >
          {loading ? (
            <ActivityIndicator size="small" color="var(--color-on-primary)" />
          ) : (
            <>
              <MaterialIcons
                name="smart-display"
                size={18}
                color={!query.trim() ? 'var(--color-on-surface-variant)' : 'var(--color-on-primary)'}
              />
              <Text
                className={!query.trim() ? 'text-on-surface-variant font-medium' : 'text-on-primary font-semibold'}
                style={typography.semiBold}
              >
                Search YouTube
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Main Body Content */}
      <ScrollView className="flex-1 px-4 mt-1" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Error State Banner */}
        {errorMessage && (
          <View className="mb-4 p-3.5 rounded-xl bg-red-950/40 border border-red-800/50 flex-row items-center gap-2.5">
            <MaterialIcons name="error-outline" size={20} color="#f87171" />
            <Text className="text-red-200 text-xs flex-1 leading-snug" style={typography.regular}>
              {errorMessage}
            </Text>
          </View>
        )}

        {/* State Display: Initial / Loading / Results / Empty */}
        {!hasSearched ? (
          <EmptyState
            title="Video Archives"
            description="Discover historical documentaries, primary newsreels, and archival footage powered by the YouTube Data API."
            source={require('../../../assets/images/archive_empty.jpg')}
          />
        ) : loading ? (
          <SearchingLoadingState
            title="Scanning Visual Broadcasts..."
            subtitle="Retrieving historical video chronicles & documentaries..."
            className="mt-6"
          />
        ) : results.length > 0 ? (
          <View className="mt-2">
            {results.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onPress={(item) => setSelectedVideo(item)}
              />
            ))}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center mt-12 px-6">
            <MaterialIcons name="videocam-off" size={44} color="var(--color-on-surface-variant)" className="mb-3 opacity-60" />
            <Text className="text-on-surface-variant text-center text-sm" style={typography.medium}>
              No historical videos found. Try adjusting your search query.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Embedded In-App Video Player */}
      <VideoPlayerModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </View>
  );
}
