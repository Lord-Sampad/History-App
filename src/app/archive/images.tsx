import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { typography } from '../../constants/typography';

import { searchGoogleImages } from '../../services/googleImageSearch';
import { fetchMuseumPaintings } from '../../services/museumApis';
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

  const fetchMuseums = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setHasSearched(true);
    const items = await fetchMuseumPaintings(query);
    setResults(items);
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar
        title="PICTURE ARCHIVES"
        leftIcon={
          <TouchableOpacity onPress={() => router.back()} className="w-9 h-9 rounded-xl bg-amber-500/12 flex items-center justify-center border border-amber-500/30 shadow-sm" activeOpacity={0.7}>
            <MaterialIcons name="arrow-back" size={20} color="#f59e0b" />
          </TouchableOpacity>
        }
      />

      <View className="px-4 pt-6 pb-2">
        <Text className="text-xl text-primary mb-4" style={typography.serif}>
          Search Images
        </Text>
        
        <View className="flex-row items-center gap-2 bg-surface-container rounded-xl p-2 border border-outline/30 mb-4">
          <MaterialIcons name="search" size={20} color="#f59e0b" className="ml-2" />
          <TextInput
            className="flex-1 text-on-surface text-base outline-none h-10"
            placeholder="Search for historical paintings, artifacts..."
            placeholderTextColor="#9a8f80"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={performGoogleImageSearch}
            style={typography.regular as any}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} className="p-2">
              <MaterialIcons name="close" size={16} color="#fb7185" />
            </TouchableOpacity>
          )}
        </View>

        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            onPress={performGoogleImageSearch}
            disabled={loading || !query.trim()}
            className={`flex-1 flex-row items-center justify-center gap-1.5 py-3 rounded-xl ${loading || !query.trim() ? 'bg-surface-container border border-outline/30 opacity-60' : 'bg-blue-600 shadow-sm'}`}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <MaterialIcons name="image-search" size={18} color={!query.trim() ? 'rgba(147, 197, 253, 0.7)' : '#ffffff'} />
                <Text className={!query.trim() ? 'text-blue-200/70 text-xs' : 'text-white text-xs'} style={typography.semiBold}>
                  Google
                </Text>
              </>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={fetchGoogleImages}
            disabled={loading || !query.trim()}
            className={`flex-1 flex-row items-center justify-center gap-1.5 py-3 rounded-xl border border-emerald-500/30 ${loading || !query.trim() ? 'bg-surface-container-low opacity-60' : 'bg-emerald-500/15 shadow-sm'}`}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#34d399" />
            ) : (
              <>
                <MaterialIcons name="travel-explore" size={18} color={!query.trim() ? 'rgba(110, 231, 183, 0.7)' : '#34d399'} />
                <Text className={!query.trim() ? 'text-emerald-300/70 text-xs' : 'text-emerald-300 text-xs'} style={typography.semiBold}>
                  Wiki
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={fetchMuseums}
            disabled={loading || !query.trim()}
            className={`flex-1 flex-row items-center justify-center gap-1.5 py-3 rounded-xl border border-amber-500/30 ${loading || !query.trim() ? 'bg-surface-container-low opacity-60' : 'bg-amber-500/15 shadow-sm'}`}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fbbf24" />
            ) : (
              <>
                <MaterialIcons name="museum" size={18} color={!query.trim() ? 'rgba(253, 224, 71, 0.7)' : '#fbbf24'} />
                <Text className={!query.trim() ? 'text-amber-300/70 text-xs' : 'text-amber-300 text-xs'} style={typography.semiBold}>
                  Museums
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
            description="Generate historical AI images or search Google Images for historical paintings, artifacts, and photographs."
            source={require('../../../assets/images/archive_empty.jpg')}
          />
        ) : loading ? (
          <SearchingLoadingState
            title="Consulting Visual Archives..."
            subtitle="Curating historical paintings, museum artifacts, and photographs..."
            className="mt-6"
          />
        ) : results.length > 0 ? (
          <View className="flex-row flex-wrap justify-between mt-4">
            {results.map((item, index) => {
              if (item.source) {
                // It's a MuseumPainting
                return (
                  <View key={item.id || `museum-${index}`} className="w-[48%]">
                    <ImageCard
                      painting={item}
                      onPress={setSelectedImage}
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
                  onPress={() => setSelectedImage(imageUrl)}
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
        onClose={() => setSelectedImage(null)} 
      />
    </View>
  );
}
