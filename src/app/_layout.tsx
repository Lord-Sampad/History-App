import { Tabs, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, PlayfairDisplay_600SemiBold, PlayfairDisplay_500Medium } from '@expo-google-fonts/playfair-display';
import { PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import '../global.css';

import { cssInterop } from 'nativewind';
import Animated from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BottomNavBar } from '../components/layout/BottomNavBar';
import { FloatingAIAction } from '../components/AIconn/FloatingAIAction';

cssInterop(Animated.View, { className: 'style' });
cssInterop(LinearGradient, { className: 'style' });

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const router = useRouter();
  const [loaded] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_500Medium,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) return null;

  return (
    <>
      <StatusBar style="light" />
      <FloatingAIAction />
      <Tabs 
        screenOptions={{ headerShown: false }}
        tabBar={(props) => (
          <BottomNavBar 
            activeTab={props.state.routeNames[props.state.index] as any} 
            onTabPress={(tab) => {
              const isFocused = props.state.routeNames[props.state.index] === tab;
              const event = props.navigation.emit({
                type: 'tabPress',
                target: props.state.routes.find((r) => r.name === tab)?.key,
                canPreventDefault: true,
              });

              if (!event.defaultPrevented) {
                if (isFocused) {
                  // Reset stack to its root if tapping the active tab
                  if (tab === 'archive') router.replace('/archive');
                  else if (tab === 'wiki') router.replace('/wiki');
                  else if (tab === 'index') router.replace('/');
                  else if (tab === 'exhibits') router.replace('/exhibits');
                  else if (tab === 'saved') router.replace('/saved');
                } else {
                  props.navigation.navigate(tab);
                }
              }
            }} 
          />
        )}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="archive" />
        <Tabs.Screen name="exhibits" />
        <Tabs.Screen name="wiki" />
        <Tabs.Screen name="saved" />
      </Tabs>
    </>
  );
}
