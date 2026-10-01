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

// Injected JavaScript that runs before and after mount to optimize WebGL/GPU performance and intercept screenshots
const INJECTED_PERF_AND_INTERCEPT_SCRIPT = `
(function() {
  if (window.__historicaInjected) return true;
  window.__historicaInjected = true;

  // 1. Disable heavy CSS backdrop-filters and blur across embedded page to free GPU memory for GIS vector decoding
  try {
    var style = document.createElement('style');
    style.id = '__historica_gpu_optimizations';
    style.textContent = [
      '*, *::before, *::after {',
      '  backdrop-filter: none !important;',
      '  -webkit-backdrop-filter: none !important;',
      '}',
      '.blur, [class*="blur"], [style*="backdrop-filter"] {',
      '  backdrop-filter: none !important;',
      '  -webkit-backdrop-filter: none !important;',
      '  filter: none !important;',
      '}'
    ].join('\\n');
    if (document.head) {
      document.head.appendChild(style);
    } else {
      document.addEventListener('DOMContentLoaded', function() {
        if (document.head && !document.getElementById('__historica_gpu_optimizations')) {
          document.head.appendChild(style);
        }
      });
    }
  } catch (e) {
    console.warn('[Historica Perf] CSS optimization error', e);
  }

  // 2. Screenshot Interception

  function notifyHost(dataUrl) {
    if (!dataUrl) return;
    try {
      var msg = JSON.stringify({ type: 'HISTORICA_SCREENSHOT', data: dataUrl });
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(msg);
      } else if (window.parent && window.parent !== window) {
        window.parent.postMessage(msg, '*');
      }
    } catch (e) {
      console.error('[Historica Intercept] Failed to send message', e);
    }
  }

  // Intercept HTMLAnchorElement.prototype.click
  var originalAnchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function() {
    var href = this.getAttribute('href') || this.href || '';
    var download = this.getAttribute('download') || this.download || '';
    if (
      href.startsWith('data:image/') ||
      href.startsWith('blob:') ||
      (download && (download.endsWith('.png') || download.endsWith('.jpg')))
    ) {
      notifyHost(href);
      return;
    }
    return originalAnchorClick.apply(this, arguments);
  };

  // Intercept document.createElement('a')
  var originalCreateElement = document.createElement.bind(document);
  document.createElement = function(tagName, options) {
    var el = originalCreateElement(tagName, options);
    if (typeof tagName === 'string' && tagName.toLowerCase() === 'a') {
      var origElClick = el.click;
      el.click = function() {
        var href = el.getAttribute('href') || el.href || '';
        var download = el.getAttribute('download') || el.download || '';
        if (
          href.startsWith('data:image/') ||
          href.startsWith('blob:') ||
          (download && (download.endsWith('.png') || download.endsWith('.jpg')))
        ) {
          notifyHost(href);
          return;
        }
        return origElClick ? origElClick.apply(this, arguments) : undefined;
      };
    }
    return el;
  };

  // Intercept navigator.share
  if (navigator.share) {
    var originalShare = navigator.share.bind(navigator);
    navigator.share = async function(data) {
      if (data && data.files && data.files.length > 0) {
        for (var i = 0; i < data.files.length; i++) {
          var file = data.files[i];
          if (
            (file.type && file.type.startsWith('image/')) ||
            (file.name && file.name.endsWith('.png'))
          ) {
            var reader = new FileReader();
            reader.onload = function() {
              if (typeof reader.result === 'string') {
                notifyHost(reader.result);
              }
            };
            reader.readAsDataURL(file);
            return Promise.resolve();
          }
        }
      }
      return originalShare(data);
    };
  }

  // Intercept window.open
  var originalOpen = window.open;
  window.open = function(url) {
    if (typeof url === 'string' && (url.startsWith('data:image/') || url.startsWith('blob:'))) {
      notifyHost(url);
      return null;
    }
    return originalOpen.apply(this, arguments);
  };

  // Global capturing click listener
  window.addEventListener(
    'click',
    function(e) {
      var node = e.target;
      while (node && node.tagName !== 'A') {
        node = node.parentElement;
      }
      if (node && node.tagName === 'A') {
        var href = node.getAttribute('href') || node.href || '';
        if (href.startsWith('data:image/') || href.startsWith('blob:')) {
          e.preventDefault();
          e.stopPropagation();
          notifyHost(href);
        }
      }
    },
    true
  );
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
      ) : (
        /* Native Rendering via react-native-webview */
        <WebView
          key={key}
          ref={webViewRef}
          source={{ uri: HISTORICA_MAP_URL }}
          injectedJavaScript={INJECTED_PERF_AND_INTERCEPT_SCRIPT}
          onMessage={handleNativeMessage}
          onShouldStartLoadWithRequest={(request) => {
            if (
              request.url.startsWith('data:image/') ||
              request.url.startsWith('blob:')
            ) {
              onScreenshotCaptured(request.url);
              return false;
            }
            return true;
          }}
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
          // --- 1. Native Hardware Acceleration & Stable GPU Layering ---
          // Use hardware layer to provide an explicit surface for WebGL rendering
          androidLayerType="hardware"
          // Keep window popups inside the single webview
          setSupportMultipleWindows={false}
          mixedContentMode="compatibility"
          // --- 2. Persistent Caching & Storage Optimization ---
          // Enables persistent disk caching for vector tiles, GeoJSON, and fonts
          cacheEnabled={true}
          // Enables HTML5 DOM storage (localStorage/IndexedDB) used by GIS engines
          domStorageEnabled={true}
          // Uses cached vector assets when available, avoiding redundant network roundtrips
          cacheMode="LOAD_DEFAULT"
          // --- 3. Touch Responsiveness & Canvas Gesture Isolation ---
          // Disables outer WebView scrolling so multi-touch pan/pinch gestures pass cleanly to Mapbox canvas
          scrollEnabled={false}
          // Prevents Android edge-glow/overscroll effect that interrupts map panning momentum
          overScrollMode="never"
          // Disables iOS elastic boundary bounce so gestures remain locked to the map
          bounces={false}
          // Standard deceleration momentum on iOS
          decelerationRate="normal"
          // --- 4. Core Web Engine Features ---
          javaScriptEnabled={true}
          originWhitelist={['*']}
          allowsInlineMediaPlayback={true}
          scalesPageToFit={true}
          // The 0.99 opacity workaround isolates Android SurfaceView compositor layers and prevents WebGL OpenGL context crash
          style={{ flex: 1, backgroundColor: '#14120e', opacity: 0.99 }}
        />
      )}
    </View>
  );
});
