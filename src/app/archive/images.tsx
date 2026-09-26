import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { typography } from '../../constants/typography';

import { searchGoogleImages } from '../../services/googleImageSearch';
import { scrapeGoogleImages } from '../../services/googleImageService';
import { AnimatedEmptyState as EmptyState } from '../../components/states/AnimatedEmptyState';
import { SearchingLoadingState } from '../../components/states/SearchingLoadingState';
import { ImageViewer } from '../../components/media/ImageViewer';
import { ImageCard } from '../../components/cards/ImageCard';

export default function ImagesSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  const performGoogleImageSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setHasSearched(true);
    
    const googleImages = await scrapeGoogleImages(query);
    setResults(googleImages);
    setLoading(false);
  };

  const fetchGoogleImages = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setHasSearched(true);
    const items = await searchGoogleImages(query + ' history painting');
    setResults(items);
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-transparent">
      <TopAppBar
        title="PICTURE ARCHIVES"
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

      <View className="px-4 pt-6 pb-2">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-xl text-primary" style={typography.serif}>
            Search Images
          </Text>

          <View className="flex-row items-center gap-1.5">
            <TouchableOpacity
              onPress={() => router.replace('/archive/videos')}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline"
            >
              <MaterialIcons name="smart-display" size={14} color="var(--color-primary)" />
              <Text className="text-primary text-[11px]" style={typography.medium}>
                Videos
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
        
        <View className="flex-row items-center gap-2 bg-surface-container rounded-xl p-2 border border-outline mb-4">
          <MaterialIcons name="search" size={20} color="var(--color-on-surface-variant)" className="ml-2" />
          <TextInput
            className="flex-1 text-on-surface text-base outline-none h-10"
            placeholder="Search for historical paintings, photographs..."
            placeholderTextColor="var(--color-on-surface-subtle)"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={performGoogleImageSearch}
            style={typography.regular as any}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} className="p-2">
              <MaterialIcons name="close" size={16} color="var(--color-on-surface-variant)" />
            </TouchableOpacity>
          )}
        </View>

        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            onPress={performGoogleImageSearch}
            disabled={loading || !query.trim()}
            className={`flex-1 flex-row items-center justify-center gap-2 py-3 rounded-xl ${loading || !query.trim() ? 'bg-surface-container border border-outline' : 'bg-primary'}`}
          >
            {loading ? (
              <ActivityIndicator size="small" color="var(--color-on-primary)" />
            ) : (
              <>
                <MaterialIcons name="image-search" size={18} color={!query.trim() ? 'var(--color-on-surface-variant)' : 'var(--color-on-primary)'} />
                <Text className={!query.trim() ? 'text-on-surface-variant font-medium' : 'text-on-primary font-semibold'} style={typography.semiBold}>
                  Google Images
                </Text>
              </>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={fetchGoogleImages}
            disabled={loading || !query.trim()}
            className={`flex-1 flex-row items-center justify-center gap-2 py-3 rounded-xl border border-outline ${loading || !query.trim() ? 'bg-surface-container-low opacity-50' : 'bg-surface-container-high'}`}
          >
            {loading ? (
              <ActivityIndicator size="small" color="var(--color-primary)" />
            ) : (
              <>
                <MaterialIcons name="travel-explore" size={18} color="var(--color-primary)" />
                <Text className="text-primary font-semibold" style={typography.semiBold}>
                  Wikipedia
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 mt-2" contentContainerStyle={{ paddingBottom: 40 }}>
        {!hasSearched ? (
          <EmptyState
            title="Visual Archives"
            description="Search Google Images or Wikipedia for historical paintings, archives, and photographs."
            source={require('../../../assets/images/archive_empty.jpg')}
          />
        ) : loading ? (
          <SearchingLoadingState
            title="Consulting Visual Archives..."
            subtitle="Curating historical paintings, archives, and photographs..."
            className="mt-6"
          />
        ) : results.length > 0 ? (
          <View className="flex-row flex-wrap justify-between mt-4">
            {results.map((item, index) => {
              if (item.source) {
                // It's a MuseumPainting
                return (
                  <View key={item.id || `archive-${index}`} className="w-[48%]">
                    <ImageCard
                      painting={item}
                      onPress={(url, title) => {
                        setSelectedImage(url);
                        setSelectedTitle(title || item.title);
                      }}
                    />
                  </View>
                );
              }

              const isAI = item.isAI;
              const isGoogleImage = typeof item === 'string';
              const imageUrl = isAI ? item.url : (isGoogleImage ? item : item.primaryImageSmall);
              const title = isAI ? 'AI Generated: ' + item.title : (isGoogleImage ? 'Historical Context Image' : item.title);
              const subtitle = isAI ? 'AI Vision' : (isGoogleImage ? 'Wikipedia Commons' : (item.objectDate || 'Unknown Date'));

              return (
                <TouchableOpacity 
                  key={item.id || imageUrl || `custom-img-${index}`} 
                  activeOpacity={0.8}
                  onPress={() => {
                    setSelectedImage(imageUrl);
                    setSelectedTitle(title);
                  }}
                  className={`${isAI ? 'w-full' : 'w-[48%]'} mb-4 bg-surface-container rounded-xl border border-outline overflow-hidden`}
                >
                  <Image
                    source={{ uri: imageUrl }}
                    className={`w-full ${isAI ? 'h-64' : 'h-40'} bg-surface-container-high`}
                    contentFit="cover"
                    transition={300}
                    cachePolicy="memory-disk"
                  />
                  <View className="p-3">
                    <Text className="text-on-surface text-xs leading-tight mb-1" style={typography.semiBold} numberOfLines={2}>
                      {title}
                    </Text>
                    <Text className="text-on-surface-variant text-[10px]" style={typography.regular} numberOfLines={1}>
                      {subtitle}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center mt-12">
            <Text className="text-on-surface-variant text-center" style={typography.medium}>
              No results found. Try adjusting your search query.
            </Text>
          </View>
        )}
      </ScrollView>

      <ImageViewer 
        url={selectedImage}
        title={selectedTitle}
        showDownload={true}
        onClose={() => {
          setSelectedImage(null);
          setSelectedTitle(null);
        }} 
      />
    </View>
  );
}
