import React from 'react';
import { View, Image, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';
import { HISTORICAL_FLAGS } from '../../constants/flags';

export function AppBackground() {
  const backgroundFlag = useAuthStore((s) => s.backgroundFlag);
  const { colors } = useTheme();

  const isWeb = Platform.OS === 'web';
  const hasFlag = backgroundFlag && backgroundFlag !== 'none';
  const selectedFlag = hasFlag ? HISTORICAL_FLAGS.find((f) => f.id === backgroundFlag) : null;

  return (
    <View style={styles.container} pointerEvents="none">
      {/* 1. Base Theme Color Fill - guarantees theme color across the app */}
      <View style={[styles.overlay, { backgroundColor: colors.background }]} />

      {/* 2. Background Flag Artwork & Atmospheric Vignette */}
      {selectedFlag && selectedFlag.source && (
        <>
          <Image
            source={selectedFlag.source}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Atmospheric Wash Layer - subtle tint */}
          <View
            style={[
              styles.overlay,
              {
                backgroundColor: colors.background,
                opacity: 0.10,
              },
            ]}
          />

          {/* Vignette Layer: softened with wider center clear zone to make flag artwork clear */}
          {isWeb ? (
            React.createElement('div', {
              style: {
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: `radial-gradient(circle at center, rgba(0, 0, 0, 0) 45%, ${colors.background} 96%)`,
                pointerEvents: 'none',
              },
            })
          ) : (
            <>
              <LinearGradient
                colors={['transparent', colors.background]}
                locations={[0.6, 1]}
                style={styles.overlay}
              />
              <LinearGradient
                colors={['transparent', colors.background]}
                locations={[0.6, 1]}
                start={{ x: 0.5, y: 0.5 }}
                end={{ x: 1, y: 1 }}
                style={[styles.overlay, { opacity: 0.5 }]}
              />
            </>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: (Platform.OS === 'web' ? 'fixed' : 'absolute') as any,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.65,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
