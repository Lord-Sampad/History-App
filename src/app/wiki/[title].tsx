import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState, useRef, useMemo } from 'react';
import { ScrollView, Text, TouchableOpacity, View, Platform } from 'react-native';
import Animated, { FadeIn, SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { WebView } from 'react-native-webview';
import { PopupDialog } from '../../components/ui/PopupDialog';
import { ImageViewer } from '../../components/media/ImageViewer';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { SkeletonArticle } from '../../components/media/SkeletonView';
import { WikiFABs } from '../../components/wiki/WikiFABs';
import { typography } from '../../constants/typography';
import { usePulseAnimation } from '../../hooks/usePulseAnimation';
import { useWikiStore } from '../../store/useWikiStore';
import { useChatStore } from '../../store/useChatStore';
import { sanitizeWikiHtml } from '../../utils/wikiHtmlParser';
import { AnimatedSaveButton } from '../../components/ui/AnimatedSaveButton';
import { useWikiRouting } from '../../hooks/useWikiRouting';
import { useUIStore } from '../../store/useUIStore';
import { useAuthStore } from '../../store/useAuthStore';
import { getActiveThemeColors, ThemeColors } from '../../services/themeEngine';

// HTML/CSS/JS shell dynamically adapting to active theme and allegiance colors
function buildHtmlPage(title: string, content: string, colors: ThemeColors): string {
  return `
    <!DOCTYPE html>
    <html style="background-color: ${colors.surfaceContainerLow};">
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <base href="https://en.wikipedia.org/wiki/${encodeURIComponent(title)}" />
      <style>
        :root {
          --color-bg: ${colors.surfaceContainerLow};
          --color-text: ${colors.onSurface};
          --color-primary: ${colors.primary};
          --color-surface: ${colors.surfaceContainer};
          --color-border: ${colors.outline};
          --color-muted: ${colors.onSurfaceVariant};
        }
        html, body {
          background-color: var(--color-bg);
          color: var(--color-text);
          font-family: -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          padding: 16px;
          line-height: 1.6;
          font-size: 16px;
          -webkit-tap-highlight-color: transparent;
        }
        /* Style adjustments */
        a { color: var(--color-primary); text-decoration: none; }
        
        /* Table Restructuring */
        .table-wrapper {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 8px;
          margin: 16px 0;
        }
        .infobox th { background: ${colors.primary}25 !important; color: var(--color-primary) !important; padding: 8px; }
        .infobox td { padding: 8px; color: var(--color-text); }
        .wikitable {
          width: 100% !important;
          border-collapse: collapse;
          margin: 0;
        }
        .wikitable th, .wikitable td {
          border: 1px solid var(--color-border);
          padding: 10px 12px;
          min-width: 120px;
        }
        .wikitable th {
          background: ${colors.primary}18;
          color: var(--color-primary);
          font-weight: 600;
          text-align: left;
        }
        .wikitable td {
          color: var(--color-text);
        }
        
        /* Hide native TOC and bulky navboxes common on Wikipedia */
        .navbox, .vertical-navbox, #toc, .toc, .toc-mobile, .mw-parser-output .toc {
          display: none !important;
        }
        
        /* Strip Wikipedia's hardcoded inline light backgrounds */
        div, table, tr, td, th, tbody, thead, tfoot, span, p, ul, li {
          background-color: transparent !important;
          background-image: none !important;
        }
        
        /* Re-apply dark backgrounds to specific container boxes */
        .infobox, .ambox, .wikitable, .thumbinner, .quotebox, .catlinks, .mbox-small, .ombox, .tmbox, .fmbox, .cmbox, .messagebox, .table-wrapper {
          background-color: var(--color-surface) !important;
          border-color: var(--color-border) !important;
        }
        
        /* Maintain our custom header backgrounds */
        .infobox th, .wikitable th {
          background-color: ${colors.primary}25 !important;
        }
        
        /* Invert math formula images in dark themes */
        ${colors.surfaceContainerLow.startsWith('#0') || colors.surfaceContainerLow.startsWith('#1') ? `
        img.mwe-math-fallback-image-inline, img.mwe-math-fallback-image-display, .mwe-math-element img {
          filter: invert(1) hue-rotate(180deg) !important;
        }
        ` : ''}

        img { max-width: 100%; height: auto; border-radius: 6px; margin: 12px 0; display: block; margin-left: auto; margin-right: auto; }
        .thumbinner { width: 100% !important; }
        .thumbcaption { font-size: 14px; color: var(--color-muted); text-align: center; margin-top: 8px; }

        /* Custom Scrollbar */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: var(--color-surface); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: var(--color-muted); }
        
        /* Hide unwanted desktop/mobile clutter */
        .mw-editsection, .sidebar, .metadata, .noprint { display: none !important; }
        
        h1, h2, h3, h4 { color: var(--color-text); font-family: Georgia, serif; margin-top: 24px; border-bottom: 1px solid var(--color-border); padding-bottom: 6px; }
      </style>
    </head>
    <body>
      ${content}
      <script>
        // Extract TOC
        var tocData = [];
        document.querySelectorAll('h2, h3').forEach(function(h) {
          var headline = h.querySelector('.mw-headline');
          var text = headline ? headline.innerText : h.innerText;
          var id = headline ? headline.id : h.id;
          if (id && text && text.trim().length > 0 && id !== 'mw-toc-heading') {
            tocData.push({ id: id, text: text.trim(), level: h.tagName.toLowerCase() });
          }
        });
        window.parent.postMessage(JSON.stringify({ type: 'WIKI_TOC', data: tocData }), '*');
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'WIKI_TOC', data: tocData }));
        }

        // Restructure big tables to be horizontally scrollable
        document.querySelectorAll('table.wikitable').forEach(function(table) {
          var wrapper = document.createElement('div');
          wrapper.className = 'table-wrapper';
          table.parentNode.insertBefore(wrapper, table);
          wrapper.appendChild(table);
        });

        document.addEventListener('click', function(e) {
          var a = e.target.closest('a');
          var img = e.target.closest('img');

          if (img && img.src) {
            e.preventDefault();
            window.parent.postMessage(JSON.stringify({ type: 'IMAGE_CLICK', url: img.src }), '*');
            if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'IMAGE_CLICK', url: img.src }));
            return;
          }

          if (a && a.href) {
            // Check if it's purely a fragment link (anchor)
            var rawHref = a.getAttribute('href');
            if (rawHref && rawHref.startsWith('#')) {
              e.preventDefault(); // Stop iframe/webview from navigating away from the HTML source
              var targetId = rawHref.substring(1);
              // Wikipedia sometimes escapes IDs, try exact match first
              var targetElement = document.getElementById(targetId);
              if (!targetElement) {
                // Try decoding the ID just in case
                try {
                  targetElement = document.getElementById(decodeURIComponent(targetId));
                } catch(e) {}
              }
              if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
              }
              return;
            }
            
            if (a.href.startsWith('https://en.wikipedia.org/wiki/')) {
              e.preventDefault();
              window.parent.postMessage(JSON.stringify({ type: 'WIKI_LINK', url: a.href }), '*');
              if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'WIKI_LINK', url: a.href }));
            } else {
              e.preventDefault();
              window.parent.postMessage(JSON.stringify({ type: 'EXTERNAL_LINK', url: a.href }), '*');
              if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'EXTERNAL_LINK', url: a.href }));
            }
          }
        });

        document.addEventListener('dblclick', function(e) {
          // Exclude links and images from text selection action
          if (!e.target.closest('a') && !e.target.closest('img')) {
            var target = e.target;
            if (target && target.innerText && target.innerText.trim().length > 10) {
              var selectedText = target.innerText.trim();
              window.parent.postMessage(JSON.stringify({ type: 'TEXT_SELECTED', text: selectedText }), '*');
              if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'TEXT_SELECTED', text: selectedText }));
            }
          }
        });
        
        // Scroll listener for FAB
        window.addEventListener('scroll', function() {
          var show = window.scrollY > 400;
          if (window.__showScrollTop !== show) {
            window.__showScrollTop = show;
            window.parent.postMessage(JSON.stringify({ type: 'SCROLL_TOP_VISIBILITY', show: show }), '*');
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SCROLL_TOP_VISIBILITY', show: show }));
            }
          }
        });

        // Listen for commands (Web iframe)
        window.addEventListener('message', function(e) {
           try {
             var data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
             if (data.type === 'SCROLL_TO_TOP') {
               window.scrollTo({ top: 0, behavior: 'smooth' });
             } else if (data.type === 'SCROLL_TO_ID') {
               var el = document.getElementById(data.id);
               if (el) el.scrollIntoView({ behavior: 'smooth' });
             }
           } catch(err) {}
        });
      </script>
    </body>
    </html>
  `;
}

export default function WikiArticle() {
  const { title } = useLocalSearchParams<{ title: string }>();
  const router = useRouter();
  const { openWikiArticle } = useWikiRouting();

  const addArticleToCache = useWikiStore((state) => state.addArticleToCache);
  const getArticleFromCache = useWikiStore((state) => state.getArticleFromCache);
  const setSelectedTextForAI = useUIStore((state) => state.setSelectedTextForAI);
  const startNewSession = useChatStore((state) => state.startNewSession);

  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [toc, setToc] = useState<any[]>([]);
  const [showToc, setShowToc] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const webViewRef = useRef<WebView>(null);
  const iframeRef = useRef<any>(null);

  // Shimmer animation for skeleton
  const shimmerStyle = usePulseAnimation(1, 800);

  useEffect(() => {
    if (!title) return;

    const fetchArticle = async () => {
      setLoading(true);
      setError(null);

      // Check local storage for saved state
      try {
        const metaStr = await AsyncStorage.getItem('savedWikiArticles_meta');
        if (metaStr) {
          const metaList = JSON.parse(metaStr);
          if (metaList.some((a: any) => a.title === title)) {
            setIsSaved(true);
          }
        } else {
          // Legacy check
          const savedArticlesStr = await AsyncStorage.getItem('savedWikiArticles');
          if (savedArticlesStr) {
            const savedArticles = JSON.parse(savedArticlesStr);
            if (savedArticles.some((a: any) => a.title === title)) {
              setIsSaved(true);
            }
          }
        }
      } catch (e) {
        console.error('Failed to read local storage', e);
      }

      // Check in-memory cache first
      const cached = getArticleFromCache(title);
      if (cached) {
        setContent(cached.content);
        setLoading(false);
        return;
      }

      // Check isolated disk cache before network
      try {
        const diskContent = await AsyncStorage.getItem(`@wiki_article_content_${title}`);
        if (diskContent) {
          setContent(diskContent);
          addArticleToCache(title, diskContent);
          setLoading(false);
          return;
        }
      } catch {}

      try {
        // Wikipedia API expects underscores instead of spaces
        const formattedTitle = title.replace(/ /g, '_');

        // Fallback to Wikipedia action=parse API
        const response = await fetch(
          `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(formattedTitle)}&format=json&prop=text&mobileformat=1&origin=*`,
          {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Linux; Android 13; SM-G998B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Mobile Safari/537.36',
              'Accept': 'application/json, text/plain, */*',
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch article');
        }

        const data = await response.json();

        if (data.error) {
          throw new Error(data.error.info || 'Failed to fetch article');
        }

        // Extract HTML, sanitize, and cache
        const rawHtml = data.parse.text['*'];
        const htmlContent = sanitizeWikiHtml(rawHtml);

        setContent(htmlContent);
        addArticleToCache(title, htmlContent);
      } catch (err) {
        console.error(err);
        setError('Failed to load article.');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [title, addArticleToCache, getArticleFromCache]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const listener = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'WIKI_LINK') {
          const nextTitle = decodeURIComponent(data.url.replace('https://en.wikipedia.org/wiki/', '').split('#')[0]);
          const skipPrefixes = ['File:', 'Special:', 'Help:', 'Wikipedia:', 'Talk:', 'Category:', 'Portal:', 'Template:'];
          if (!skipPrefixes.some(p => nextTitle.startsWith(p))) {
            openWikiArticle(nextTitle);
          }
        } else if (data.type === 'EXTERNAL_LINK') {
          WebBrowser.openBrowserAsync(data.url);
        } else if (data.type === 'SCROLL_TOP_VISIBILITY') {
          setShowScrollTop(data.show);
        } else if (data.type === 'WIKI_TOC') {
          setToc(data.data);
        } else if (data.type === 'IMAGE_CLICK') {
          setSelectedImage(data.url);
        } else if (data.type === 'TEXT_SELECTED') {
          setSelectedTextForAI(data.text);
        }
      } catch {}
    };
    window.addEventListener('message', listener as EventListener);
    return () => window.removeEventListener('message', listener as EventListener);
  }, [openWikiArticle, setSelectedTextForAI]);

  const { themePreference, favoriteEmpire } = useAuthStore();
  const themeColors = useMemo(() => getActiveThemeColors(themePreference, favoriteEmpire), [themePreference, favoriteEmpire]);

  // Memoized HTML template: re-computes if title, content, or theme changes
  const htmlTemplate = useMemo(() => {
    if (!content || !title) return '';
    return buildHtmlPage(title, content, themeColors);
  }, [title, content, themeColors]);

  // WebView Link Interception and Messages
  const handleShouldStartLoadWithRequest = (request: any) => {
    const { url } = request;

    // Let anchor links (e.g., #History) process internally by the WebView
    if (url.includes('#') && (url.startsWith('about:blank') || url.includes(encodeURIComponent(title as string)))) {
      return true;
    }

    // Intercept internal Wikipedia links
    if (url.startsWith('https://en.wikipedia.org/wiki/')) {
      const nextTitle = decodeURIComponent(url.replace('https://en.wikipedia.org/wiki/', '').split('#')[0]);
      
      const skipPrefixes = ['File:', 'Special:', 'Help:', 'Wikipedia:', 'Talk:', 'Category:', 'Portal:', 'Template:'];
      if (!skipPrefixes.some(p => nextTitle.startsWith(p))) {
        // Only open if it's not the exact same title
        if (nextTitle !== title) {
          openWikiArticle(nextTitle);
        }
      }
      return false; // Stop WebView from navigating
    }

    // Intercept external links
    if (url !== 'about:blank' && !url.startsWith('file://')) {
      WebBrowser.openBrowserAsync(url);
      return false; // Stop WebView from navigating
    }

    return true;
  };

  const onWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'SCROLL_TOP_VISIBILITY') {
        setShowScrollTop(data.show);
      } else if (data.type === 'WIKI_TOC') {
        setToc(data.data);
      } else if (data.type === 'IMAGE_CLICK') {
        setSelectedImage(data.url);
      } else if (data.type === 'WIKI_LINK') {
        const nextTitle = decodeURIComponent(data.url.replace('https://en.wikipedia.org/wiki/', '').split('#')[0]);
        const skipPrefixes = ['File:', 'Special:', 'Help:', 'Wikipedia:', 'Talk:', 'Category:', 'Portal:', 'Template:'];
        if (!skipPrefixes.some(p => nextTitle.startsWith(p)) && nextTitle !== title) {
          openWikiArticle(nextTitle);
        }
      } else if (data.type === 'EXTERNAL_LINK') {
        WebBrowser.openBrowserAsync(data.url);
      } else if (data.type === 'TEXT_SELECTED') {
        setSelectedTextForAI(data.text);
      }
    } catch {}
  };

  const scrollToTop = () => {
    if (Platform.OS === 'web') {
      if (iframeRef.current && iframeRef.current.contentWindow) {
         iframeRef.current.contentWindow.postMessage(JSON.stringify({ type: 'SCROLL_TO_TOP' }), '*');
      }
    } else {
      webViewRef.current?.injectJavaScript('window.scrollTo({top: 0, behavior: "smooth"}); true;');
    }
  };

  const scrollToId = (id: string) => {
    if (Platform.OS === 'web') {
      if (iframeRef.current && iframeRef.current.contentWindow) {
         iframeRef.current.contentWindow.postMessage(JSON.stringify({ type: 'SCROLL_TO_ID', id }), '*');
      }
    } else {
      const js = `
        var el = document.getElementById('${id}');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        true;
      `;
      webViewRef.current?.injectJavaScript(js);
    }
  };

  const handleSave = async () => {
    if (!title || !content) return;
    try {
      const metaStr = await AsyncStorage.getItem('savedWikiArticles_meta');
      let metaList: { title: string; savedAt: number }[] = [];
      if (metaStr) {
        metaList = JSON.parse(metaStr);
      } else {
        // Migrate legacy savedWikiArticles if any
        const legacyStr = await AsyncStorage.getItem('savedWikiArticles');
        if (legacyStr) {
          try {
            const legacy = JSON.parse(legacyStr);
            if (Array.isArray(legacy)) {
              metaList = legacy.map((a: any) => ({ title: a.title, savedAt: a.savedAt || Date.now() }));
            }
          } catch {}
        }
      }

      if (isSaved) {
        // Unsave logic
        metaList = metaList.filter(a => a.title !== title);
        await AsyncStorage.setItem('savedWikiArticles_meta', JSON.stringify(metaList));
        await AsyncStorage.removeItem(`@wiki_article_content_${title}`);
        setIsSaved(false);
      } else {
        // Save logic
        const exists = metaList.find(a => a.title === title);
        if (!exists) {
          metaList.push({ title, savedAt: Date.now() });
          await AsyncStorage.setItem('savedWikiArticles_meta', JSON.stringify(metaList));
          await AsyncStorage.setItem(`@wiki_article_content_${title}`, content);
          setIsSaved(true);
        }
      }
    } catch (e) {
      console.error('Failed to toggle save article', e);
    }
  };

  return (
    <Animated.View
      className="flex-1 bg-transparent"
      entering={SlideInRight.duration(300).springify()}
      exiting={SlideOutRight.duration(200)}
    >
      <TopAppBar
        title={title?.replace(/_/g, ' ') || 'ARTICLE'}
        leftIcon={
          <TouchableOpacity
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/wiki');
              }
            }}
            className="p-1 -ml-1 rounded"
          >
            <MaterialIcons name="arrow-back" size={24} color="var(--color-on-surface)" />
          </TouchableOpacity>
        }
        rightAction={
          <View className="flex-row items-center gap-1">
            {/* Send wiki content and link as reference to AI */}
            <TouchableOpacity
              onPress={() => {
                const wikiLink = `https://en.wikipedia.org/wiki/${title}`;
                const plainText = content?.replace(/<[^>]*>?/gm, '').substring(0, 15000) || '';
                const referenceContent = `Source: ${wikiLink}\n\n${plainText}`;
                startNewSession(undefined, referenceContent);
                router.push({ pathname: '/archive/chat' });
              }}
              className="p-2"
              disabled={loading || !content}
            >
              <MaterialIcons name="chat-bubble-outline" size={24} color={(!loading && content) ? "var(--color-primary)" : "var(--color-outline)"} />
            </TouchableOpacity>
            <AnimatedSaveButton 
              isSaved={isSaved} 
              onPress={handleSave} 
              disabled={loading || !content} 
            />
          </View>
        }
      />

      {loading ? (
        <Animated.View style={shimmerStyle} className="px-5 pt-4 flex-1">
          <SkeletonArticle />
        </Animated.View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-on-surface-variant text-center text-base mb-4" style={typography.medium}>
            {error}
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-surface-container px-6 py-3 rounded-xl border border-outline"
          >
            <Text className="text-primary" style={typography.semiBold}>Go Back</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-1 bg-transparent relative">
          {content && (
            <Animated.View entering={FadeIn.duration(400)} className="flex-1 bg-transparent">
              {Platform.OS === 'web' ? (
                <iframe
                  ref={iframeRef}
                  srcDoc={htmlTemplate}
                  style={{ width: '100%', height: '100%', border: 'none', flex: 1, backgroundColor: 'transparent' }}
                  sandbox="allow-scripts allow-same-origin allow-popups"
                />
              ) : (
                <WebView
                  ref={webViewRef}
                  source={{ html: htmlTemplate, baseUrl: `https://en.wikipedia.org/wiki/${title}` }}
                  style={{ backgroundColor: 'transparent', flex: 1 }}
                  containerStyle={{ backgroundColor: 'transparent' }}
                  onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
                  onMessage={onWebViewMessage}
                  allowsLinkPreview={false}
                />
              )}
            </Animated.View>
          )}
        </View>
      )}

      <WikiFABs
        showScrollTop={showScrollTop}
        hasToc={toc.length > 0 && !loading && !error}
        onScrollTop={scrollToTop}
        onOpenToc={() => setShowToc(true)}
      />

      {/* TOC Popup Dialog */}
      <PopupDialog visible={showToc} onClose={() => setShowToc(false)}>
        <Text className="text-xl text-on-surface text-center mb-5" style={typography.serif}>Contents</Text>
        <ScrollView className="max-h-[60vh] pb-6" showsVerticalScrollIndicator={false}>
          {toc.map((item, index) => (
            <TouchableOpacity
              key={`toc-${index}`}
              className={`py-3 ${item.level === 'h3' ? 'pl-8' : 'pl-2'} border-b border-surface-variant`}
              onPress={() => {
                setShowToc(false);
                setTimeout(() => scrollToId(item.id), 300); // Wait for dialog to close
              }}
            >
              <Text 
                className={`text-base ${item.level === 'h3' ? 'text-on-surface-variant' : 'text-on-surface'}`} 
                style={item.level === 'h3' ? typography.regular : typography.medium}
              >
                {item.text}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </PopupDialog>

      {/* Fullscreen Image Viewer */}
      <ImageViewer url={selectedImage} onClose={() => setSelectedImage(null)} />

    </Animated.View>
  );
}
