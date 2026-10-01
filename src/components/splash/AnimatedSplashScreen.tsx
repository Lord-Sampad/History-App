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
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const SPLASH_BACKDROP = require('../../../assets/images/splash_backdrop.png');
const SPLASH_EMBLEM = require('../../../assets/images/splash_emblem.png');

interface AnimatedSplashScreenProps {
  isReady: boolean;
  onFinish: () => void;
}

export function AnimatedSplashScreen({ isReady, onFinish }: AnimatedSplashScreenProps) {
  const favoriteEmpire = useAuthStore((s) => s.favoriteEmpire);
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const customWelcomeText = useAuthStore((s) => s.customWelcomeText);
  const { colors } = useTheme();

  const primaryColor = colors.primary || favoriteEmpire?.primaryColor || '#e9c176';

  // Animation values
  const bgScale = useRef(new Animated.Value(1.06)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const emblemScale = useRef(new Animated.Value(0.85)).current;
  const emblemOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(16)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.8)).current;
  const loadingProgress = useRef(new Animated.Value(0)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;

  // Resolve user display name
  const rawName =
    profile?.display_name && profile.display_name !== 'Guest Historian'
      ? profile.display_name
      : (user?.user_metadata?.full_name || 'Julian Vance');
  const userName = rawName.trim();

  // User set welcome message or honorable empire fallback
  const welcomeMessage = customWelcomeText?.trim()
    ? customWelcomeText.trim()
    : favoriteEmpire?.id === 'british'
    ? 'Welcome, Mein Lord'
    : favoriteEmpire?.id === 'roman'
    ? 'Ave Dominus'
    : 'Welcome, Historian';

  useEffect(() => {
    // 1. Background subtle Ken Burns drift & entrance
    Animated.parallel([
      Animated.timing(bgOpacity, {
        toValue: 0.9,
        duration: 800,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(bgScale, {
        toValue: 1,
        duration: 3200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    // 2. Emblem spring entrance
    Animated.sequence([
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(emblemOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(emblemScale, {
          toValue: 1,
          friction: 6.5,
          tension: 45,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ]).start();

    // 3. Central headline and scholar badge entrance
    Animated.sequence([
      Animated.delay(250),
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

    // 4. Looping pulse for online scholar status dot
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(pulseScale, {
            toValue: 2.4,
            duration: 1200,
            easing: Easing.out(Easing.quad),
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0,
            duration: 1200,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
        Animated.parallel([
          Animated.timing(pulseScale, {
            toValue: 1,
            duration: 0,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.8,
            duration: 0,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
        Animated.delay(300),
      ])
    );
    pulseLoop.start();

    // 5. Progress bar animation towards 85%
    Animated.timing(loadingProgress, {
      toValue: 0.85,
      duration: 1800,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: false,
    }).start();

    return () => {
      pulseLoop.stop();
    };
  }, []);

  // When app resources and fonts are ready, complete progress to 100% and gracefully fade out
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
        { opacity: exitOpacity, zIndex: 99999, backgroundColor: '#0e0e0e' },
      ]}
      pointerEvents={isReady ? 'none' : 'auto'}
    >
      {/* 1. Full-bleed Immersive Historical Canvas Backdrop */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Animated.Image
          source={SPLASH_BACKDROP}
          style={[
            StyleSheet.absoluteFill,
            {
              width: SCREEN_WIDTH,
              height: SCREEN_HEIGHT,
              opacity: bgOpacity,
              transform: [{ scale: bgScale }],
            },
          ]}
          resizeMode="cover"
        />

        {/* Multi-layered Obsidian/Charcoal Vignettes for High Editorial Readability */}
        <LinearGradient
          colors={['rgba(14, 14, 14, 0.85)', 'rgba(18, 18, 18, 0.35)', 'rgba(14, 14, 14, 0.85)']}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['#0e0e0e', 'rgba(14, 14, 14, 0.7)', 'transparent']}
          locations={[0, 0.2, 0.5]}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 220 }}
        />
        <LinearGradient
          colors={['transparent', 'rgba(14, 14, 14, 0.75)', '#0e0e0e']}
          locations={[0, 0.45, 1]}
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 280 }}
        />
      </View>

      {/* 2. Top Spacer */}
      <View style={{ height: 60 }} />

      {/* 3. Centered Iconic Composition (Gold Astrolabe Emblem, Welcome Headline, Scholar Status) */}
      <View className="flex-1 items-center justify-center px-6">
        {/* Emblem Anchor with Ambient Golden Glow */}
        <Animated.View
          style={{
            opacity: emblemOpacity,
            transform: [{ scale: emblemScale }],
          }}
          className="items-center justify-center mb-6"
        >
          {/* Ambient Golden Halo Glow */}
          <View
            style={{
              position: 'absolute',
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: `${primaryColor}22`,
            }}
          />

          {/* Emblem Glass Frame */}
          <View
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl p-2 items-center justify-center shadow-2xl"
            style={{
              backgroundColor: 'rgba(32, 31, 31, 0.55)',
              borderColor: `${primaryColor}45`,
              borderWidth: 1.5,
            }}
          >
            <Image
              source={SPLASH_EMBLEM}
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Monumental Classical Serif Welcome Headline */}
        <Animated.View
          style={{
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslateY }],
          }}
          className="items-center w-full"
        >
          {/* User Set Welcome Message (replacing "Welcome to") */}
          <Text
            className="text-center text-on-surface"
            style={{
              fontFamily: 'PlayfairDisplay_600SemiBold',
              fontSize: 26,
              lineHeight: 34,
              letterSpacing: -0.3,
              color: '#e5e2e1',
              textShadowColor: 'rgba(0, 0, 0, 0.85)',
              textShadowOffset: { width: 0, height: 2 },
              textShadowRadius: 10,
            }}
          >
            {welcomeMessage}
          </Text>

          {/* User Name in Calligraphy/Serif (replacing "Nocturne Archives") */}
          <Text
            className="text-center italic"
            style={{
              fontFamily: 'PlayfairDisplay_600SemiBold',
              fontSize: 28,
              lineHeight: 36,
              color: primaryColor,
              marginTop: 4,
              textShadowColor: 'rgba(0, 0, 0, 0.75)',
              textShadowOffset: { width: 0, height: 2 },
              textShadowRadius: 8,
            }}
          >
            {userName}
          </Text>

          {/* Authenticated Scholar Status Pill */}
          <View
            className="flex-row items-center gap-2.5 px-4 py-1.5 rounded-full mt-6 shadow-md"
            style={{
              backgroundColor: 'rgba(28, 27, 27, 0.75)',
              borderColor: 'rgba(78, 70, 57, 0.45)',
              borderWidth: 1,
            }}
          >
            {/* Live Indicator with Ping Wave */}
            <View className="relative w-2.5 h-2.5 items-center justify-center">
              <Animated.View
                style={{
                  position: 'absolute',
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: primaryColor,
                  transform: [{ scale: pulseScale }],
                  opacity: pulseOpacity,
                }}
              />
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: primaryColor,
                }}
              />
            </View>

            <Text
              className="text-xs font-medium tracking-wide"
              style={{
                fontFamily: 'PlusJakartaSans_500Medium',
                color: '#d1c5b4',
              }}
            >
              Imperial Archives • Connected
            </Text>
          </View>
        </Animated.View>
      </View>

      {/* 4. Bottom Atmospheric Loading State */}
      <View className="items-center pb-12 px-6">
        {/* Minimalist Hairline Golden Progress Indicator */}
        <View
          style={{
            width: 176,
            height: 2,
            backgroundColor: 'rgba(53, 53, 52, 0.55)',
            borderRadius: 1,
            overflow: 'hidden',
            marginBottom: 12,
          }}
        >
          <Animated.View
            style={{
              height: '100%',
              borderRadius: 1,
              backgroundColor: primaryColor,
              width: loadingProgress.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            }}
          />
        </View>

        {/* Sync Microcopy */}
        <Text
          className="text-center font-normal tracking-widest text-[11px]"
          style={{
            fontFamily: 'PlusJakartaSans_400Regular',
            color: 'rgba(154, 143, 128, 0.85)',
          }}
        >
          Synchronizing archival records...
        </Text>
      </View>
    </Animated.View>
  );
}
