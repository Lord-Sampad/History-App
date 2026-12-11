import { Tabs, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as WebBrowser from 'expo-web-browser';

// Enable WebBrowser OAuth redirect completion across app
WebBrowser.maybeCompleteAuthSession();

import { useFonts, PlayfairDisplay_600SemiBold, PlayfairDisplay_500Medium } from '@expo-google-fonts/playfair-display';
import { PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans';
import { Cinzel_400Regular, Cinzel_600SemiBold, Cinzel_700Bold } from '@expo-google-fonts/cinzel';
import { MedievalSharp_400Regular } from '@expo-google-fonts/medievalsharp';
import { EBGaramond_400Regular, EBGaramond_500Medium, EBGaramond_600SemiBold, EBGaramond_700Bold } from '@expo-google-fonts/eb-garamond';
import React, { useEffect, useCallback } from 'react';
import '../global.css';

import { cssInterop } from 'nativewind';
import Animated from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BottomNavBar } from '../components/layout/BottomNavBar';
import { FloatingAIAction } from '../components/AIconn/FloatingAIAction';
import { useAuthStore } from '../store/useAuthStore';
import { ThemeProvider } from '../context/ThemeContext';
import { AppBackground } from '../components/layout/AppBackground';
import { AnimatedSplashScreen } from '../components/splash/AnimatedSplashScreen';
import { InitialAuthModal } from '../components/auth/InitialAuthModal';
import { InAppNotificationBanner } from '../components/notifications/InAppNotificationBanner';
import { sendWelcomeNotification } from '../services/notificationService';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Image as ExpoImage } from 'expo-image';

try {
  cssInterop(LinearGradient, { className: 'style' });
  cssInterop(ExpoImage, { className: 'style' });
} catch {}

function AppTabBar({ state, navigation }: any) {
  const currentRoute = state.routeNames[state.index];

  const handleTabPress = useCallback((tab: string) => {
    const isFocused =
      currentRoute === tab ||
      (tab === 'exhibits' && currentRoute === 'index') ||
      (tab === 'board' && currentRoute === 'saved');
    const targetRoute = state.routes.find((r: any) => r.name === tab);
    const event = navigation.emit({
      type: 'tabPress',
      target: targetRoute?.key,
      canPreventDefault: true,
    });

    if (!event.defaultPrevented) {
      if (isFocused) {
        if (tab === 'archive') {
          navigation.navigate('archive', { screen: 'index' });
        } else if (tab === 'wiki') {
          navigation.navigate('wiki', { screen: 'index' });
        } else if (tab === 'board') {
          navigation.navigate('board', { screen: 'index' });
        }
      } else {
        navigation.navigate(tab);
      }
    }
  }, [currentRoute, state, navigation]);

  return (
    <BottomNavBar
      activeTab={currentRoute as any}
      onTabPress={handleTabPress as any}
    />
  );
}

export default function TabLayout() {
  const router = useRouter();
  const hasCompletedInitialAuth = useAuthStore((s) => s.hasCompletedInitialAuth);
  const user = useAuthStore((s) => s.user);
  const appReloadKey = useAuthStore((s) => s.appReloadKey);

  const [loaded, fontError] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_500Medium,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    Cinzel_400Regular,
    Cinzel_600SemiBold,
    Cinzel_700Bold,
    MedievalSharp_400Regular,
    EBGaramond_400Regular,
    EBGaramond_500Medium,
    EBGaramond_600SemiBold,
    EBGaramond_700Bold,
  });

  const [showSplash, setShowSplash] = React.useState(true);
  const [isAppReady, setIsAppReady] = React.useState(false);

  const welcomeSentRef = React.useRef(false);

  const handleFinishSplash = useCallback(() => {
    setShowSplash(false);
    if (!welcomeSentRef.current) {
      welcomeSentRef.current = true;
      try {
        const state = useAuthStore.getState();
        const empire = state.favoriteEmpire?.id || 'british';
        const profile = state.profile;
        const user = state.user;
        const userName =
          profile?.display_name && profile.display_name !== 'Guest Historian'
            ? profile.display_name
            : (user?.user_metadata?.full_name || 'Sampad');
        const greeting =
          state.customWelcomeText ||
          (empire === 'british' ? 'Mein Lord' : (empire === 'roman' ? 'Dominus' : 'Esteemed Historian'));
        sendWelcomeNotification(greeting, userName);
      } catch (e) {
        console.warn('Error in welcome notification:', e);
      }
    }
  }, []);

  useEffect(() => {
    // 1. Initialize auth and load user profile & settings
    useAuthStore.getState().initAuth();

    // 2. Hide native splash so our custom animated splash takes over smoothly
    SplashScreen.hideAsync().catch(() => {});

    // 3. Absolute safety fallback: guarantee splash dismissal after 2.5s
    const hardTimeout = setTimeout(() => {
      setIsAppReady(true);
      handleFinishSplash();
    }, 2500);

    return () => clearTimeout(hardTimeout);
  }, [handleFinishSplash]);

  useEffect(() => {
    if (loaded || fontError) {
      // When fonts are ready, trigger smooth entrance and finish after 1.2s
      const timer = setTimeout(() => {
        setIsAppReady(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [loaded, fontError]);

  const showInitialAuth = !showSplash && !hasCompletedInitialAuth && !user;

  return (
    <SafeAreaProvider key={`safe-area-${appReloadKey}`}>
      <ThemeProvider key={`theme-${appReloadKey}`}>
        <AppBackground />
        <InAppNotificationBanner />
        <FloatingAIAction />
        <Tabs 
          initialRouteName="exhibits"
          screenOptions={{
              headerShown: false,
              sceneStyle: { backgroundColor: 'transparent' },
            }}
          tabBar={(props) => <AppTabBar {...props} />}
        >
          <Tabs.Screen name="exhibits" />
          <Tabs.Screen name="today" />
          <Tabs.Screen name="archive" />
          <Tabs.Screen name="wiki" />
          <Tabs.Screen name="board" />
          <Tabs.Screen name="saved" options={{ href: null }} />
          <Tabs.Screen name="index" options={{ href: null }} />
          <Tabs.Screen name="profile" options={{ href: null }} />
          <Tabs.Screen name="auth" options={{ href: null }} />
        </Tabs>

        {/* First-launch non-cancellable Authentication Pop-Up */}
        <InitialAuthModal visible={showInitialAuth} />

        {showSplash && (
          <AnimatedSplashScreen
            isReady={isAppReady}
            onFinish={handleFinishSplash}
          />
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
