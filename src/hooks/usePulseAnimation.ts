import { useEffect } from 'react';
import { Easing } from 'react-native';
import { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

/**
 * Reusable pulse/breathe animation hook.
 * Returns an animated style that scales between 1 and `maxScale` continuously.
 */
export function usePulseAnimation(maxScale = 1.08, duration = 1200) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(maxScale, { duration, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [maxScale, duration, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return animatedStyle;
}
