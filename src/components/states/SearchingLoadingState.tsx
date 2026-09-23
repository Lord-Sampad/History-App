import { Image } from 'expo-image';
import { memo } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { typography } from '../../constants/typography';
import { usePulseAnimation } from '../../hooks/usePulseAnimation';

interface SearchingLoadingStateProps {
  title?: string;
  subtitle?: string;
  size?: number;
  className?: string;
}

/**
 * Reusable animated loading state for search queries across Archive and Wiki screens.
 * Uses the searching.svg illustration with smooth breathing animation and curatorial styling.
 */
export const SearchingLoadingState = memo(function SearchingLoadingState({
  title = 'Searching the Archives...',
  subtitle = 'Scanning historical scrolls, records, and primary artifacts...',
  size = 200,
  className = '',
}: SearchingLoadingStateProps) {
  const pulseStyle = usePulseAnimation(1.04, 1500);

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      className={`flex-1 justify-center items-center px-6 py-10 ${className}`}
    >
      <Animated.View
        style={[{ width: size, height: size }, pulseStyle]}
        className="items-center justify-center mb-6"
      >
        <Image
          source={require('../animations/searching.svg')}
          style={{ width: '100%', height: '100%' }}
          contentFit="contain"
          transition={250}
        />
      </Animated.View>

      <Text
        className="text-xl text-primary text-center mb-2 tracking-wide"
        style={typography.serif}
      >
        {title}
      </Text>

      {subtitle ? (
        <Text
          className="text-xs text-on-surface-variant text-center leading-relaxed max-w-xs"
          style={typography.regular}
        >
          {subtitle}
        </Text>
      ) : null}

      {/* Subtle status pill badge */}
      <View className="flex-row items-center gap-2 mt-5 px-3.5 py-1.5 rounded-full bg-surface-container border border-primary/25">
        <View className="w-2 h-2 rounded-full bg-primary" />
        <Text
          className="text-[10px] text-primary uppercase tracking-widest"
          style={typography.semiBold}
        >
          Query in Progress
        </Text>
      </View>
    </Animated.View>
  );
});
