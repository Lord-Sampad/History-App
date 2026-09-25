import { MaterialIcons } from '@expo/vector-icons';
import React, { useState, useMemo } from 'react';
import { Modal, ScrollView, TouchableOpacity, View, useWindowDimensions, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';

interface ImageViewerProps {
  url: string | null;
  onClose: () => void;
}

// Convert Wikipedia thumbnails to high-resolution (capped at 1920px to prevent OOM)
const getHighResUrl = (imgUrl: string) => {
  let fullUrl = imgUrl.startsWith('//') ? `https:${imgUrl}` : imgUrl;
  
  if (fullUrl.includes('/thumb/')) {
    const parts = fullUrl.split('/thumb/');
    if (parts.length === 2) {
      const rightPart = parts[1];
      const lastSlash = rightPart.lastIndexOf('/');
      
      if (lastSlash !== -1) {
        const originalPath = rightPart.substring(0, lastSlash);
        // If the original is an SVG, request a large 1024px PNG thumbnail
        if (originalPath.toLowerCase().endsWith('.svg')) {
          const filename = rightPart.substring(lastSlash + 1);
          const newFilename = filename.replace(/^\d+px-/, '1024px-');
          return `${parts[0]}/thumb/${originalPath}/${newFilename}`;
        }
        // Request safe 1920px max resolution rather than raw 50MB original master
        const filename = rightPart.substring(lastSlash + 1);
        const newFilename = filename.replace(/^\d+px-/, '1920px-');
        return `${parts[0]}/thumb/${originalPath}/${newFilename}`;
      }
    }
  }
  return fullUrl;
};

export function ImageViewer({ url, onClose }: ImageViewerProps) {
  const { width, height } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const [useFallback, setUseFallback] = useState(false);
  const [prevUrl, setPrevUrl] = useState<string | null>(null);

  if (url !== prevUrl) {
    setPrevUrl(url);
    setUseFallback(false);
    setLoading(true);
  }

  const highResUrl = useMemo(() => (url ? getHighResUrl(url) : null), [url]);
  const imgSource = useFallback ? url : highResUrl;

  if (!url) return null;

  return (
    <Modal visible={!!url} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/95 justify-center items-center relative">
        {loading && (
          <ActivityIndicator size="large" color="var(--color-primary)" style={{ position: 'absolute' }} />
        )}
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}
          maximumZoomScale={5}
          minimumZoomScale={1}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          bouncesZoom={true}
        >
          {imgSource && (
            <Image
              source={{ uri: imgSource }}
              contentFit="contain"
              transition={200}
              cachePolicy="memory-disk"
              onLoadEnd={() => setLoading(false)}
              onError={() => {
                // If high res image 404s or fails to load, fallback to the safe low-res thumbnail
                if (!useFallback && url && imgSource !== url) {
                  setUseFallback(true);
                } else {
                  setLoading(false);
                }
              }}
              style={{ width, height }}
            />
          )}
        </ScrollView>
        <TouchableOpacity
          onPress={onClose}
          className="absolute top-12 right-6 bg-black p-3 rounded-full border-2 border-white/80 z-50 shadow-[0px_4px_12px_rgba(0,0,0,0.8)] elevation-10"
        >
          <MaterialIcons name="close" size={26} color="white" />
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
