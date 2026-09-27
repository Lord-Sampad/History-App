import { Tabs, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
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
import { AnimatedSplashScreen } from '../components/splash/AnimatedSplashScreen';
import { sendWelcomeNotification } from '../services/notificationService';

cssInterop(Animated.View, { className: 'style' });
cssInterop(LinearGradient, { className: 'style' });

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppTabBar({ state, navigation }: any) {
  const router = useRouter();
  const currentRoute = state.routeNames[state.index];

  const handleTabPress = useCallback((tab: string) => {
    const isFocused =
      currentRoute === tab || (tab === 'exhibits' && currentRoute === 'index');
    const event = navigation.emit({
      type: 'tabPress',
      target: state.routes.find((r: any) => r.name === tab)?.key,
      canPreventDefault: true,
    });

    if (!event.defaultPrevented) {
      if (isFocused) {
        // Reset stack to its root if tapping the active tab
        if (tab === 'archive') router.replace('/archive');
        else if (tab === 'wiki') router.replace('/wiki');
        else if (tab === 'index') router.replace('/');
        else if (tab === 'today') router.replace('/today' as any);
        else if (tab === 'exhibits') router.replace('/exhibits');
        else if (tab === 'saved') router.replace('/saved');
      } else {
        navigation.navigate(tab);
      }
    }
  }, [currentRoute, state, navigation, router]);

  return (
    <BottomNavBar
      activeTab={currentRoute as any}
      onTabPress={handleTabPress as any}
    />
  );
}

export default function TabLayout() {
  const router = useRouter();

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

  const [fontTimeout, setFontTimeout] = React.useState(false);
  const [showSplash, setShowSplash] = React.useState(true);
  const [isAppReady, setIsAppReady] = React.useState(false);

  useEffect(() => {
    // 1. Initialize auth and load user profile & settings
    useAuthStore.getState().initAuth();

    // 2. Hide native splash so our custom animated splash takes over smoothly
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  useEffect(() => {
    // Fallback if fonts take more than 1.2s to load over the network
    const timer = setTimeout(() => {
      setFontTimeout(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const isFontReady = loaded || fontError || fontTimeout;
    if (isFontReady) {
      // Keep user on animated splash screen for at least 2.2s so animations play and background loads
      const timer = setTimeout(() => {
        setIsAppReady(true);
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [loaded, fontError, fontTimeout]);

  return (
    <ThemeProvider>
      <FloatingAIAction />
      <Tabs 
        screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: 'transparent' },
          }}
        tabBar={(props) => <AppTabBar {...props} />}
      >
        <Tabs.Screen name="today" />
        <Tabs.Screen name="archive" />
        <Tabs.Screen name="exhibits" />
        <Tabs.Screen name="wiki" />
        <Tabs.Screen name="saved" />
        <Tabs.Screen name="index" options={{ href: null }} />
      </Tabs>

      {showSplash && (
        <AnimatedSplashScreen
          isReady={isAppReady}
          onFinish={() => {
            setShowSplash(false);
            const state = useAuthStore.getState();
            const empire = state.favoriteEmpire?.id || 'british';
            const profile = state.profile;
            const user = state.user;
            const userName =
              profile?.display_name && profile.display_name !== 'Guest Historian'
                ? profile.display_name
                : (user?.user_metadata?.full_name || 'Sampad');
            const greeting = empire === 'british' ? 'Mein Lord' : (empire === 'roman' ? 'Dominus' : 'Esteemed Historian');
            sendWelcomeNotification(greeting, userName);
          }}
        />
      )}
    </ThemeProvider>
  );
}
