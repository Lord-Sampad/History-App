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

cssInterop(Animated.View, { className: 'style' });
cssInterop(LinearGradient, { className: 'style' });

SplashScreen.preventAutoHideAsync();

function AppTabBar({ state, navigation }: any) {
  const router = useRouter();

  const handleTabPress = useCallback((tab: string) => {
    const currentRoute = state.routeNames[state.index];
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
  }, [state, navigation, router]);

  return (
    <BottomNavBar
      activeTab={state.routeNames[state.index] as any}
      onTabPress={handleTabPress as any}
    />
  );
}

export default function TabLayout() {
  const router = useRouter();

  const [loaded] = useFonts({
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

  useEffect(() => {
    useAuthStore.getState().initAuth();
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) return null;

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
    </ThemeProvider>
  );
}
