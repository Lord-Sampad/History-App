import React from 'react';
import { View, Image, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';
import { HISTORICAL_FLAGS } from '../../constants/flags';

export function AppBackground() {
  const backgroundFlag = useAuthStore((s) => s.backgroundFlag);
  const { colors } = useTheme();

  if (!backgroundFlag || backgroundFlag === 'none') {
    return null;
  }

  const selectedFlag = HISTORICAL_FLAGS.find((f) => f.id === backgroundFlag);
  if (!selectedFlag || !selectedFlag.source) {
    return null;
  }

  const isWeb = Platform.OS === 'web';

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Background Flag Artwork */}
      <Image
        source={selectedFlag.source}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Atmospheric Wash Layer blending into current theme */}
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: colors.background,
            opacity: 0.55,
          },
        ]}
      />

      {/* Vignette Layer: Exactly as specified by user:
          background: radial-gradient(circle, rgba(0, 0, 0, 0) 25%, <bgcolor> 100%);
      */}
      {isWeb ? (
        <View
          style={[
            styles.overlay,
            {
              // @ts-ignore: web standard radial gradient
              backgroundImage: `radial-gradient(circle at center, rgba(0, 0, 0, 0) 25%, ${colors.background} 100%)`,
            },
          ]}
        />
      ) : (
        <>
          <LinearGradient
            colors={[colors.background, 'transparent', colors.background]}
            locations={[0, 0.5, 1]}
            style={styles.overlay}
          />
          <LinearGradient
            colors={[colors.background, 'transparent', colors.background]}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.overlay, { opacity: 0.6 }]}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    opacity: 0.35,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
