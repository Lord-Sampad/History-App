import { Image } from 'expo-image';
import React from 'react';
import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { usePulseAnimation } from '../hooks/usePulseAnimation';
import { typography } from '../constants/typography';

interface AnimatedEmptyStateProps {
  /** expo-image compatible source — require(...) or { uri: '...' } */
  source: React.ComponentProps<typeof Image>['source'];
  label: string;
  size?: number;
}

/**
 * Animated SVG illustration + label for empty/loading states.
 * Replaces the repeated inline pattern in search.tsx.
 */
export const AnimatedEmptyState = React.memo(function AnimatedEmptyState({
  source,
  label,
  size = 220,
}: AnimatedEmptyStateProps) {
  const animatedStyle = usePulseAnimation(1.08);

  return (
    <View className="flex-1 justify-center items-center mt-24">
      <Animated.View style={animatedStyle}>
        <Image
          source={source}
          style={{ width: size, height: size }}
          contentFit="contain"
        />
      </Animated.View>
      <Text
        className="text-center text-on-surface mt-6 text-sm tracking-widest"
        style={typography.medium}
      >
        {label}
      </Text>
    </View>
  );
});
