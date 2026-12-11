import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Platform,
  TouchableOpacity,
  Linking,
  InteractionManager,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useNetInfo } from '@react-native-community/netinfo';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

const HISTORICA_MAP_URL = 'https://map.historica.org/';

export interface HistoricalMapViewRef {
  takeScreenshot: () => void;
  reload: () => void;
}

interface HistoricalMapViewProps {
  onScreenshotCaptured: (dataUrl: string) => void;
  onLoadingChange?: (loading: boolean) => void;
}

// Lightweight injected CSS to disable heavy backdrop-filters and optimize GPU memory
const INJECTED_PERF_AND_INTERCEPT_SCRIPT = `
(function() {
  if (window.__historicaInjected) return true;
  window.__historicaInjected = true;

  try {
    var style = document.createElement('style');
    style.id = '__historica_gpu_optimizations';
    style.textContent = '*, *::before, *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }';
    (document.head || document.documentElement).appendChild(style);
  } catch (e) {}
})();
true;
`;

export const HistoricalMapView = forwardRef<
  HistoricalMapViewRef,
  HistoricalMapViewProps
>(function HistoricalMapView(
  { onScreenshotCaptured, onLoadingChange },
  ref
) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [key, setKey] = useState(0);
  const webViewRef = useRef<WebView>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const netInfo = useNetInfo();

  const isOffline = netInfo.isConnected === false;
  const [isReady, setIsReady] = useState(Platform.OS === 'web');

  // Defer native WebView mount until screen transition and window layout settle
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const task = InteractionManager.runAfterInteractions(() => {
      setIsReady(true);
    });
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 250);
    return () => {
      task.cancel();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  // Web event listeners: cross-window messages, image paste, and image drag-and-drop
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleWindowMessage = (event: MessageEvent) => {
      try {
        const payload =
          typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (payload?.type === 'HISTORICA_SCREENSHOT' && payload.data) {
          onScreenshotCaptured(payload.data);
        } else if (
          typeof event.data === 'string' &&
          event.data.startsWith('data:image/')
        ) {
          onScreenshotCaptured(event.data);
        }
      } catch {
        if (
          typeof event.data === 'string' &&
          event.data.startsWith('data:image/')
        ) {
          onScreenshotCaptured(event.data);
        }
      }
    };

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                onScreenshotCaptured(reader.result);
              }
            };
            reader.readAsDataURL(file);
            break;
          }
        }
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              onScreenshotCaptured(reader.result);
            }
          };
          reader.readAsDataURL(file);
        }
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
    };

    window.addEventListener('message', handleWindowMessage);
    window.addEventListener('paste', handlePaste);
    window.addEventListener('drop', handleDrop);
    window.addEventListener('dragover', handleDragOver);

    return () => {
      window.removeEventListener('message', handleWindowMessage);
      window.removeEventListener('paste', handlePaste);
      window.removeEventListener('drop', handleDrop);
      window.removeEventListener('dragover', handleDragOver);
    };
  }, [onScreenshotCaptured]);

  const captureWebScreenshot = useCallback(async () => {
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getDisplayMedia === 'function'
      ) {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: {
            displaySurface: 'browser',
          },
          // @ts-ignore
          preferCurrentTab: true,
          selfBrowserSurface: 'include',
          systemAudio: 'exclude',
        });

        const video = document.createElement('video');
        video.srcObject = stream;
        video.muted = true;
        await video.play();

        // Brief delay to ensure frame is painted
        await new Promise((r) => setTimeout(r, 200));

        const iframeRect = iframeRef.current?.getBoundingClientRect();
        const scaleX = video.videoWidth / (window.innerWidth || 1);
        const scaleY = video.videoHeight / (window.innerHeight || 1);

        const canvas = document.createElement('canvas');
        if (iframeRect && iframeRect.width > 0 && iframeRect.height > 0) {
          const sx = Math.max(0, iframeRect.left * scaleX);
          const sy = Math.max(0, iframeRect.top * scaleY);
          const sw = Math.min(video.videoWidth - sx, iframeRect.width * scaleX);
          const sh = Math.min(video.videoHeight - sy, iframeRect.height * scaleY);
          canvas.width = sw;
          canvas.height = sh;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
        } else {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(video, 0, 0);
        }

        stream.getTracks().forEach((track) => track.stop());
        const dataUrl = canvas.toDataURL('image/png');
        onScreenshotCaptured(dataUrl);
      }
    } catch (err) {
      console.warn('[HistoricalMapView] Web capture was cancelled or failed:', err);
    }
  }, [onScreenshotCaptured]);

  useImperativeHandle(ref, () => ({
    takeScreenshot: () => {
      if (Platform.OS === 'web') {
        captureWebScreenshot();
      } else {
        if (webViewRef.current) {
          webViewRef.current.injectJavaScript(`
            (function() {
              try {
                var btn = document.querySelector('button[title*="Screenshot" i], [aria-label*="Screenshot" i], [title*="Capture" i], [aria-label*="Capture" i], .fa-camera');
                if (btn) {
                  btn.click();
                  return;
                }
              } catch (e) {}

              try {
                var canvases = Array.from(document.querySelectorAll('canvas'));
                if (canvases.length > 0) {
                  var target = canvases.reduce(function(prev, curr) {
                    return (curr.width * curr.height > prev.width * prev.height) ? curr : prev;
                  }, canvases[0]);
                  var url = target.toDataURL('image/png');
                  var msg = JSON.stringify({ type: 'HISTORICA_SCREENSHOT', data: url });
                  if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                    window.ReactNativeWebView.postMessage(msg);
                  }
                }
              } catch (err) {
                console.error('Snapshot capture error', err);
              }
            })();
            true;
          `);
        }
      }
    },
    reload: () => {
      setHasError(false);
      setLoading(true);
      setKey((prev) => prev + 1);
      if (Platform.OS === 'web' && iframeRef.current) {
        iframeRef.current.src = HISTORICA_MAP_URL;
      }
    },
  }));

  const handleNativeMessage = (event: any) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload.type === 'HISTORICA_SCREENSHOT' && payload.data) {
        onScreenshotCaptured(payload.data);
      }
    } catch {
      if (
        typeof event.nativeEvent.data === 'string' &&
        event.nativeEvent.data.startsWith('data:image/')
      ) {
        onScreenshotCaptured(event.nativeEvent.data);
      }
    }
  };

  if (isOffline) {
    return (
      <View className="flex-1 bg-surface-container-low items-center justify-center p-6">
        <View className="w-16 h-16 rounded-2xl bg-surface-container border border-outline items-center justify-center mb-4">
          <MaterialIcons name="cloud-off" size={32} color={colors.primary} />
        </View>
        <Text className="text-xl text-primary mb-2 text-center" style={typography.serif}>
          Cartography Offline
        </Text>
        <Text className="text-on-surface-variant text-sm text-center mb-6 max-w-sm" style={typography.regular}>
          Historica interactive map requires an active internet connection to stream vector tiles and timeline data.
        </Text>
        <TouchableOpacity
          onPress={() => setKey((k) => k + 1)}
          className="flex-row items-center gap-2 px-5 py-2.5 rounded-xl bg-primary"
        >
          <MaterialIcons name="refresh" size={18} color={colors.onPrimary} />
          <Text className="text-on-primary text-sm" style={typography.semiBold}>
            Retry Connection
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black relative">
      {/* Loading Overlay */}
      {loading && (
        <View className="absolute inset-0 z-20 bg-surface-container-low/95 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-primary text-xs uppercase tracking-widest mt-3" style={typography.semiBold}>
            Initializing Historica Cartography...
          </Text>
          <Text className="text-on-surface-variant text-[11px] mt-1" style={typography.regular}>
            Loading vector tiles & historical boundaries
          </Text>
        </View>
      )}

      {/* Error Fallback */}
      {hasError && (
        <View className="absolute inset-0 z-20 bg-surface-container-low items-center justify-center p-6">
          <MaterialIcons name="map" size={40} color={colors.primary} className="mb-3" />
          <Text className="text-primary text-base text-center mb-2" style={typography.serif}>
            Failed to Load Historical Atlas
          </Text>
          <Text className="text-on-surface-variant text-xs text-center mb-5 max-w-xs" style={typography.regular}>
            The interactive map service could not initialize or was interrupted. You can reload the map or open Historica in your browser.
          </Text>
          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              onPress={() => {
                setHasError(false);
                setLoading(true);
                setKey((k) => k + 1);
              }}
              className="flex-row items-center gap-1.5 px-4 py-2.5 bg-primary rounded-xl"
            >
              <MaterialIcons name="refresh" size={16} color={colors.onPrimary} />
              <Text className="text-on-primary text-xs" style={typography.semiBold}>
                Reload Map
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                Linking.openURL(HISTORICA_MAP_URL).catch(() => {});
              }}
              className="flex-row items-center gap-1.5 px-4 py-2.5 border border-outline bg-surface-container rounded-xl"
            >
              <MaterialIcons name="open-in-browser" size={16} color={colors.primary} />
              <Text className="text-primary text-xs" style={typography.semiBold}>
                Open in Browser
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Web Rendering via responsive iframe */}
      {Platform.OS === 'web' ? (
        <iframe
          key={key}
          ref={iframeRef}
          src={HISTORICA_MAP_URL}
          title="Historica Interactive Map"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            backgroundColor: '#14120e',
          }}
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setHasError(true);
          }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : isReady ? (
        /* Native Rendering via react-native-webview */
        <WebView
          key={key}
          ref={webViewRef}
          source={{ uri: HISTORICA_MAP_URL }}
          injectedJavaScript={INJECTED_PERF_AND_INTERCEPT_SCRIPT}
          onMessage={handleNativeMessage}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setHasError(true);
          }}
          // Prevent fatal OS termination if Chromium WebGL GPU process crashes
          onRenderProcessGone={(syntheticEvent) => {
            try {
              const didCrash = syntheticEvent?.nativeEvent?.didCrash;
              console.warn('[HistoricalMapView] Render process gone, didCrash:', didCrash);
            } catch (e) {
              console.warn('[HistoricalMapView] Error handling onRenderProcessGone:', e);
            }
            setLoading(false);
            setHasError(true);
          }}
          // Keep window popups inside the single webview
          setSupportMultipleWindows={false}
          mixedContentMode="compatibility"
          // Persistent Caching & Storage Optimization for vector tiles, GeoJSON, and fonts
          cacheEnabled={true}
          domStorageEnabled={true}
          cacheMode="LOAD_DEFAULT"
          // Touch Responsiveness & Canvas Gesture Isolation
          scrollEnabled={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          // Core Web Engine Features
          javaScriptEnabled={true}
          originWhitelist={['*']}
          allowsInlineMediaPlayback={true}
          scalesPageToFit={true}
          containerStyle={{ backgroundColor: '#14120e' }}
          style={{ flex: 1, backgroundColor: '#14120e' }}
        />
      ) : null}
    </View>
  );
});
