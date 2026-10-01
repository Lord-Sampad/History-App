import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  Image,
  Dimensions,
  StyleSheet,
  Easing,
  Platform,
} from 'react-native';
import { useAuthStore } from '../../store/useAuthStore';
import { typography } from '../../constants/typography';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const TWO_JIMA_IMAGE = require('../../../assets/images/two jima.png');
const TWO_JIMA_ASSET = Image.resolveAssetSource(TWO_JIMA_IMAGE);
const TWO_JIMA_ASPECT_RATIO =
  TWO_JIMA_ASSET && TWO_JIMA_ASSET.width && TWO_JIMA_ASSET.height
    ? TWO_JIMA_ASSET.width / TWO_JIMA_ASSET.height
    : 2011 / 2333;

interface AnimatedSplashScreenProps {
  isReady: boolean;
  onFinish: () => void;
}

/**
 * Returns greeting honorific tailored to the user's selected historical empire allegiance.
 * Example: British -> "Mein Lord", Roman -> "Ave Dominus", etc.
 */
function getEmpireGreeting(empireId: string): { title: string; subtitle: string } {
  switch (empireId?.toLowerCase()) {
    case 'british':
      return {
        title: 'Mein Lord',
        subtitle: 'The Royal Archives Await Your Pleasure',
      };
    case 'roman':
      return {
        title: 'Ave Dominus',
        subtitle: 'Senatus Populusque Romanus Welcomes You',
      };
    case 'ottoman':
      return {
        title: 'Padishah',
        subtitle: 'The Sublime Porte Welcomes Your Intellect',
      };
    case 'maurya':
      return {
        title: 'Samrat',
        subtitle: 'May Dhamma and Righteousness Guide Your Scroll',
      };
    case 'egypt':
      return {
        title: 'Pharaoh',
        subtitle: 'May the Eternal Wisdom of Thoth Illuminate You',
      };
    case 'french':
      return {
        title: 'Monseigneur',
        subtitle: 'Bienvenue au Salon des Siècles Historiques',
      };
    case 'spain':
      return {
        title: 'Mi Señor',
        subtitle: 'Los Archivos del Imperio Os Saludan',
      };
    case 'han':
      return {
        title: 'Huangdi',
        subtitle: 'The Imperial Grand Annals Await the Sovereign',
      };
    default:
      return {
        title: 'Mein Lord',
        subtitle: 'Keeper of Recorded Time and Civilizations',
      };
  }
}

export function AnimatedSplashScreen({ isReady, onFinish }: AnimatedSplashScreenProps) {
  const favoriteEmpire = useAuthStore((s) => s.favoriteEmpire);
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const customWelcomeText = useAuthStore((s) => s.customWelcomeText);

  // Animations
  const iconScale = useRef(new Animated.Value(0.85)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(15)).current;
  const loadingProgress = useRef(new Animated.Value(0)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;

  // Resolve user's display name or honorable fallback in calligraphy
  const rawName =
    profile?.display_name && profile.display_name !== 'Guest Historian'
      ? profile.display_name
      : (user?.user_metadata?.full_name || 'Sampad');
  const userName = rawName.trim();

  // Empire Greeting (or Custom Welcome Salutation)
  const defaultGreeting = getEmpireGreeting(favoriteEmpire?.id || 'british').title;
  const greetingTitle = (customWelcomeText || defaultGreeting).toUpperCase();

  useEffect(() => {
    // 1. Icon spring entrance
    Animated.parallel([
      Animated.timing(iconOpacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.quad),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(iconScale, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    // 2. Greeting & Name entrance
    Animated.sequence([
      Animated.delay(150),
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(contentTranslateY, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ]).start();

    // 3. Smooth progress bar animation towards 85%
    Animated.timing(loadingProgress, {
      toValue: 0.85,
      duration: 1800,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: false,
    }).start();
  }, []);

  // When app is ready in background, complete loading bar to 100% and fade out splash
  useEffect(() => {
    if (isReady) {
      Animated.timing(loadingProgress, {
        toValue: 1,
        duration: 350,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }).start(() => {
        setTimeout(() => {
          Animated.timing(exitOpacity, {
            toValue: 0,
            duration: 450,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: Platform.OS !== 'web',
          }).start(() => {
            onFinish();
          });
        }, 150);
      });
    }
  }, [isReady]);

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { opacity: exitOpacity, zIndex: 99999, backgroundColor: '#0a0a0e' },
      ]}
      pointerEvents={isReady ? 'none' : 'auto'}
    >
      {/* Middle of screen: Icon, Title, Greeting, Name in calligraphy, and Animated Loading Bar */}
      <View className="flex-1 items-center justify-center px-6">
        {/* App Icon */}
        <Animated.View
          style={{
            opacity: iconOpacity,
            transform: [{ scale: iconScale }],
          }}
          className="mb-4 items-center justify-center"
        >
          <View className="w-20 h-20 rounded-2xl overflow-hidden border border-primary/40 bg-surface-container-low shadow-xl p-1 items-center justify-center">
            <Image
              source={require('../../../assets/images/icon.png')}
              className="w-full h-full rounded-xl"
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Content Container */}
        <Animated.View
          style={{
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslateY }],
          }}
          className="items-center w-full"
        >
          {/* Main App Title */}
          <Text
            className="text-3xl text-on-surface font-extrabold tracking-[0.18em] uppercase text-center"
            style={[
              typography.serif,
              {
                color: '#fcf8ee',
                textShadowColor: 'rgba(0, 0, 0, 0.7)',
                textShadowOffset: { width: 0, height: 2 },
                textShadowRadius: 4,
              },
            ]}
          >
            History App
          </Text>

          {/* Divider */}
          <View className="flex-row items-center my-2.5 gap-2">
            <View
              style={{
                width: 40,
                height: 1,
                backgroundColor: favoriteEmpire?.primaryColor || '#e9c176',
                opacity: 0.5,
              }}
            />
            <Text className="text-primary text-xs">✦</Text>
            <View
              style={{
                width: 40,
                height: 1,
                backgroundColor: favoriteEmpire?.primaryColor || '#e9c176',
                opacity: 0.5,
              }}
            />
          </View>

          {/* Empire Greeting Title (e.g. MEIN LORD for British) */}
          <View className="px-3.5 py-1 rounded-full bg-primary/15 border border-primary/30 mb-2 shadow-sm">
            <Text
              className="text-xs uppercase font-bold tracking-[0.25em] text-primary"
              style={{ fontFamily: 'Cinzel_700Bold' }}
            >
              {greetingTitle}
            </Text>
          </View>

          {/* User Name in Calligraphy */}
          <Text
            className="text-3xl sm:text-4xl font-bold text-center tracking-wider mb-6"
            style={{
              fontFamily: 'EBGaramond_600SemiBold',
              fontStyle: 'italic',
              color: '#f6e2b3',
              textShadowColor: 'rgba(233,193,118,0.3)',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 6,
            }}
          >
            {userName}
          </Text>

          {/* Animated Loading Bar */}
          <View className="w-56 h-1.5 bg-white/10 rounded-full overflow-hidden border border-white/5">
            <Animated.View
              style={{
                height: '100%',
                borderRadius: 999,
                backgroundColor: favoriteEmpire?.primaryColor || '#e9c176',
                width: loadingProgress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              }}
            />
          </View>
        </Animated.View>
      </View>

      {/* Bottom Image: Two Jima historical photograph taking its natural size across full bottom width */}
      <View style={styles.bottomImageContainer}>
        <Image
          source={TWO_JIMA_IMAGE}
          style={styles.bottomImage}
          resizeMode="cover"
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bottomImageContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bottomImage: {
    width: '100%',
    aspectRatio: TWO_JIMA_ASPECT_RATIO,
  },
});
