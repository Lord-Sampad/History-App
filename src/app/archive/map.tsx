import React, { useRef, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { HistoricalMapView, HistoricalMapViewRef } from '../../components/map/HistoricalMapView';
import { ImageViewer } from '../../components/media/ImageViewer';
import { FloatingIconButton } from '../../components/ui/FloatingIconButton';
import { typography } from '../../constants/typography';

export default function HistoricalMapScreen() {
  const router = useRouter();
  const mapRef = useRef<HistoricalMapViewRef>(null);

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isLoadingMap, setIsLoadingMap] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);

  const handleScreenshotCaptured = useCallback((pngDataUrl: string) => {
    setIsCapturing(false);
    setCapturedImage(pngDataUrl);
  }, []);

  const handleTakeScreenshot = useCallback(() => {
    setIsCapturing(true);
    mapRef.current?.takeScreenshot();
    setTimeout(() => {
      setIsCapturing(false);
    }, 4000);
  }, []);

  return (
    <View className="flex-1 bg-transparent">
      {/* Top App Bar with back navigation */}
      <TopAppBar
        title="HISTORICAL ATLAS"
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
        rightAction={
          <View className="flex-row items-center gap-1.5">
            <TouchableOpacity
              onPress={() => router.replace('/archive/images')}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline"
            >
              <MaterialIcons name="photo-library" size={13} color="var(--color-primary)" />
              <Text className="text-primary text-[10px]" style={typography.medium}>
                Images
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.replace('/archive/videos')}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline"
            >
              <MaterialIcons name="smart-display" size={13} color="var(--color-primary)" />
              <Text className="text-primary text-[10px]" style={typography.medium}>
                Videos
              </Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Main Map Viewer (shortened by 69px to accommodate bottom navbar and expose history timeline) */}
      <View className="flex-1 relative mb-[69px]">
        <HistoricalMapView
          ref={mapRef}
          onScreenshotCaptured={handleScreenshotCaptured}
          onLoadingChange={setIsLoadingMap}
        />

        {/* Floating camera icon that captures screenshot and shows in ImageViewer */}
        <FloatingIconButton
          icon="camera-alt"
          onPress={handleTakeScreenshot}
          loading={isCapturing}
          accessibilityLabel="Capture Map Screenshot"
          className="bottom-16 right-4"
        />
      </View>

      {/* Graceful full-screen Image Viewer for captured snapshot with Download capability */}
      <ImageViewer
        url={capturedImage}
        title="Historical Map Capture"
        showDownload={true}
        onClose={() => setCapturedImage(null)}
      />
    </View>
  );
}
