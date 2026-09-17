import { MaterialIcons } from '@expo/vector-icons';
import React, { useState, useEffect } from 'react';
import { Modal, ScrollView, Image, TouchableOpacity, View, Dimensions, Platform, ActivityIndicator } from 'react-native';

interface ImageViewerProps {
  url: string | null;
  onClose: () => void;
}

export function ImageViewer({ url, onClose }: ImageViewerProps) {
  const [imgSource, setImgSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Convert Wikipedia thumbnails to high resolution or original URLs
  const getHighResUrl = (imgUrl: string) => {
    let fullUrl = imgUrl.startsWith('//') ? `https:${imgUrl}` : imgUrl;
    
    if (fullUrl.includes('/thumb/')) {
      const parts = fullUrl.split('/thumb/');
      if (parts.length === 2) {
        const rightPart = parts[1];
        const lastSlash = rightPart.lastIndexOf('/');
        
        if (lastSlash !== -1) {
          const originalPath = rightPart.substring(0, lastSlash);
          // React Native Image doesn't support SVGs out of the box. 
          // If the original is an SVG, request a large 1024px PNG thumbnail instead.
          if (originalPath.toLowerCase().endsWith('.svg')) {
            const filename = rightPart.substring(lastSlash + 1);
            const newFilename = filename.replace(/^\d+px-/, '1024px-');
            return `${parts[0]}/thumb/${originalPath}/${newFilename}`;
          }
          // Otherwise, return the true original image URL for max quality
          return `${parts[0]}/${originalPath}`;
        }
      }
    }
    return fullUrl;
  };

  useEffect(() => {
    if (url) {
      setImgSource(getHighResUrl(url));
      setLoading(true);
    } else {
      setImgSource(null);
    }
  }, [url]);

  if (!url) return null;

  return (
    <Modal visible={!!url} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/95 justify-center items-center relative">
        {loading && (
          <ActivityIndicator size="large" color="#fccf7c" style={{ position: 'absolute' }} />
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
              resizeMode="contain"
              onLoadEnd={() => setLoading(false)}
              onError={() => {
                // If high res image 404s or fails to load, fallback to the safe low-res thumbnail
                if (imgSource !== url) {
                  setImgSource(url);
                } else {
                  setLoading(false);
                }
              }}
              style={{ 
                width: Dimensions.get('window').width, 
                height: Dimensions.get('window').height 
              }}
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
