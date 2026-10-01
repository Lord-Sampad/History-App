import { MaterialIcons } from '@expo/vector-icons';
import React, { useState, useMemo, useEffect } from 'react';
import {
  Modal,
  ScrollView,
  TouchableOpacity,
  View,
  Text,
  useWindowDimensions,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { typography } from '../../constants/typography';
import {
  isImageDownloaded,
  downloadImageToGallery,
} from '../../services/imageDownloadService';
import { useTheme } from '../../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ImageViewerProps {
  url: string | null;
  onClose: () => void;
  title?: string | null;
  showDownload?: boolean;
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

export function ImageViewer({
  url,
  onClose,
  title,
  showDownload = false,
}: ImageViewerProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const [useFallback, setUseFallback] = useState(false);
  const [prevUrl, setPrevUrl] = useState<string | null>(null);

  const [isDownloaded, setIsDownloaded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccessMsg, setDownloadSuccessMsg] = useState<string | null>(null);

  if (url !== prevUrl) {
    setPrevUrl(url);
    setUseFallback(false);
    setLoading(true);
    setDownloadSuccessMsg(null);
  }

  useEffect(() => {
    let isMounted = true;
    if (url && showDownload) {
      isImageDownloaded(url).then((status) => {
        if (isMounted) setIsDownloaded(status);
      });
    } else {
      setIsDownloaded(false);
    }
    return () => {
      isMounted = false;
    };
  }, [url, showDownload]);

  const highResUrl = useMemo(() => (url ? getHighResUrl(url) : null), [url]);
  const imgSource = useFallback ? url : highResUrl;

  const handleDownload = async () => {
    if (!url || downloading || isDownloaded) return;
    setDownloading(true);
    try {
      const result = await downloadImageToGallery(url, title || undefined);
      if (result.success) {
        setIsDownloaded(true);
        setDownloadSuccessMsg('Saved to device gallery');
        setTimeout(() => {
          setDownloadSuccessMsg(null);
        }, 3000);
      } else {
        const msg = result.error || 'Failed to download image.';
        if (Platform.OS === 'web') {
          alert(msg);
        } else {
          Alert.alert('Download Failed', msg);
        }
      }
    } catch (err: any) {
      const msg = err?.message || 'Download failed.';
      if (Platform.OS === 'web') {
        alert(msg);
      } else {
        Alert.alert('Download Error', msg);
      }
    } finally {
      setDownloading(false);
    }
  };

  if (!url) return null;

  return (
    <Modal visible={!!url} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/95 justify-center items-center relative">
        {/* Loading Spinner */}
        {loading && (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ position: 'absolute' }}
          />
        )}

        {/* Optional Title Banner (Top Left) */}
        {title ? (
          <View
            className="absolute left-6 right-20 z-40 bg-black/75 px-4 py-2 rounded-2xl border border-white/20 backdrop-blur-md"
            style={{ top: Math.max(insets.top + 12, 48) }}
          >
            <Text
              className="text-[10px] uppercase tracking-widest text-primary font-bold"
              style={typography.semiBold}
            >
              Historical Archive
            </Text>
            <Text
              className="text-xs sm:text-sm font-bold text-white truncate"
              style={typography.serif}
              numberOfLines={1}
            >
              {title}
            </Text>
          </View>
        ) : null}

        {/* Dismiss Button (Top Right) */}
        <TouchableOpacity
          onPress={onClose}
          className="absolute right-6 bg-black p-3 rounded-full border-2 border-white/80 z-50 shadow-[0px_4px_12px_rgba(0,0,0,0.8)] elevation-10 active:opacity-70"
          style={{ top: Math.max(insets.top + 12, 48) }}
          accessibilityLabel="Close image viewer"
        >
          <MaterialIcons name="close" size={24} color="white" />
        </TouchableOpacity>

        {/* Pinch-to-zoom Image Surface */}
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

        {/* Optional Download to Gallery Button or Status Pill (Bottom Center) */}
        {showDownload && (
          <View
            className="absolute left-0 right-0 items-center justify-center z-50 pointer-events-box-none"
            style={{ bottom: Math.max(insets.bottom + 20, 32) }}
          >
            {isDownloaded ? (
              <View className="flex-row items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-950/90 border border-emerald-500/70 shadow-2xl backdrop-blur-md">
                <MaterialIcons name="check-circle" size={18} color="#10b981" />
                <Text className="text-xs font-semibold text-emerald-300">
                  {downloadSuccessMsg || 'Saved in Device Gallery'}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={handleDownload}
                disabled={downloading}
                activeOpacity={0.8}
                className="flex-row items-center gap-2 px-5 py-2.5 rounded-full bg-primary border border-primary shadow-2xl active:scale-95"
                accessibilityLabel="Save image to device gallery"
              >
                {downloading ? (
                  <ActivityIndicator size="small" color={colors.onPrimary} />
                ) : (
                  <MaterialIcons name="file-download" size={19} color={colors.onPrimary} />
                )}
                <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">
                  {downloading ? 'Saving to Gallery...' : 'Save to Gallery'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
}
