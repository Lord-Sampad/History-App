import React, { useRef, useState, useCallback, Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { MaterialIcons } from '@expo/vector-icons';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { HistoricalMapView, HistoricalMapViewRef } from '../../components/map/HistoricalMapView';
import { ImageViewer } from '../../components/media/ImageViewer';
import { FloatingIconButton } from '../../components/ui/FloatingIconButton';
import { IconButton } from '../../components/ui/IconButton';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackColors: { primary: string; onPrimary: string; surfaceContainer: string; outline: string };
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class MapErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('[MapErrorBoundary] Uncaught map render error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  handleOpenBrowser = () => {
    WebBrowser.openBrowserAsync('https://map.historica.org/', {
      toolbarColor: '#0e0e0e',
      secondaryToolbarColor: '#1c1b18',
      enableBarCollapsing: true,
      showTitle: true,
    }).catch(() => {
      Linking.openURL('https://map.historica.org/').catch(() => {});
    });
  };

  render() {
    if (this.state.hasError) {
      const { fallbackColors } = this.props;
      return (
        <View className="flex-1 items-center justify-center p-6 bg-surface-container-low">
          <MaterialIcons name="map" size={44} color={fallbackColors.primary} className="mb-3" />
          <Text className="text-primary text-base font-serif mb-2 text-center">
            Historical Atlas Interrupted
          </Text>
          <Text className="text-on-surface-variant text-xs text-center mb-5 max-w-xs">
            The interactive map canvas encountered a rendering conflict on your device graphics layer. You can retry or explore Historica directly in browser.
          </Text>
          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              onPress={this.handleRetry}
              className="px-4 py-2.5 rounded-xl bg-primary flex-row items-center gap-1.5"
            >
              <MaterialIcons name="refresh" size={16} color={fallbackColors.onPrimary} />
              <Text className="text-on-primary text-xs font-semibold">
                Retry Atlas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={this.handleOpenBrowser}
              className="px-4 py-2.5 rounded-xl border border-outline bg-surface-container flex-row items-center gap-1.5"
            >
              <MaterialIcons name="open-in-browser" size={16} color={fallbackColors.primary} />
              <Text className="text-primary text-xs font-semibold">
                Open in Browser
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

export default function HistoricalMapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const mapRef = useRef<HistoricalMapViewRef>(null);

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isLoadingMap, setIsLoadingMap] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);

  const handleOpenBrowser = useCallback(() => {
    WebBrowser.openBrowserAsync('https://map.historica.org/', {
      toolbarColor: '#0e0e0e',
      secondaryToolbarColor: '#1c1b18',
      enableBarCollapsing: true,
      showTitle: true,
    }).catch(() => {
      Linking.openURL('https://map.historica.org/').catch(() => {});
    });
  }, []);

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
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* Top App Bar with back navigation */}
      <TopAppBar
        title="HISTORICAL ATLAS"
        leftIcon={
          <IconButton
            icon="arrow-back"
            color={colors.primary}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/archive');
              }
            }}
          />
        }
        rightAction={
          <View className="flex-row items-center gap-1.5">
            <TouchableOpacity
              onPress={handleOpenBrowser}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline"
            >
              <MaterialIcons name="open-in-browser" size={13} color={colors.primary} />
              <Text className="text-primary text-[10px]" style={typography.medium}>
                Browser
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.replace('/archive/images')}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline"
            >
              <MaterialIcons name="photo-library" size={13} color={colors.primary} />
              <Text className="text-primary text-[10px]" style={typography.medium}>
                Images
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.replace('/archive/videos')}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container border border-outline"
            >
              <MaterialIcons name="smart-display" size={13} color={colors.primary} />
              <Text className="text-primary text-[10px]" style={typography.medium}>
                Videos
              </Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Main Map Viewer (shortened to accommodate bottom navbar and expose history timeline) */}
      <View className="flex-1 relative" style={{ marginBottom: 60 + insets.bottom }}>
        <MapErrorBoundary fallbackColors={colors}>
          <HistoricalMapView
            ref={mapRef}
            onScreenshotCaptured={handleScreenshotCaptured}
            onLoadingChange={setIsLoadingMap}
          />
        </MapErrorBoundary>

        {/* Floating camera icon that captures screenshot and shows in ImageViewer */}
        <FloatingIconButton
          icon="camera-alt"
          onPress={handleTakeScreenshot}
          loading={isCapturing}
          accessibilityLabel="Capture Map Screenshot"
          className="right-4"
          style={{ bottom: 16 }}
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
