import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { typography } from '../../constants/typography';
import { usePulseAnimation } from '../../hooks/usePulseAnimation';
import { useTheme } from '../../context/ThemeContext';

interface AnimatedEmptyStateProps {
  /** expo-image compatible source — require(...) or { uri: '...' } */
  source: React.ComponentProps<typeof Image>['source'];
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: keyof typeof MaterialIcons.glyphMap;
  size?: number;
}

/**
 * Animated SVG illustration + label for empty/loading states.
 * Replaces the repeated inline pattern in search.tsx.
 */
export const AnimatedEmptyState = React.memo(function AnimatedEmptyState({
  source,
  title,
  description,
  actionLabel,
  onAction,
  icon,
  size = 140,
}: AnimatedEmptyStateProps) {
  const { colors } = useTheme();
  const animatedStyle = usePulseAnimation(1.04);

  return (
    <View className="flex-1 justify-center items-center px-4 py-8 w-full flex-row gap-5">
      <View className="rounded-2xl border border-primary/20 shadow-lg shrink-0 bg-surface-container p-1 relative" style={{ width: size + 10, height: size + 10 }}>
        <Animated.View style={[{ width: size, height: size }, animatedStyle]} className="rounded-xl overflow-hidden relative">
          <Image
            source={source}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
          />
          <View className="absolute inset-0 bg-black/10" />
        </Animated.View>
      </View>

      <View className="flex-1 flex-col items-start justify-center">
        <Text className="text-xl text-primary mb-2 text-left" style={typography.serif}>
          {title}
        </Text>

        <Text className="text-xs text-on-surface-variant mb-4 leading-relaxed text-left" style={typography.regular}>
          {description}
        </Text>

        {actionLabel && onAction && (
          <TouchableOpacity
            onPress={onAction}
            className="flex-row items-center gap-1.5 bg-surface-container-high px-4 py-2.5 rounded-full border border-primary/30 self-start"
          >
            {icon && <MaterialIcons name={icon} size={16} color={colors.primary} />}
            <Text className="text-primary uppercase tracking-widest text-[11px] font-semibold" style={typography.semiBold}>
              {actionLabel}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});
