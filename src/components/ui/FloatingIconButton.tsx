import React from 'react';
import { TouchableOpacity, ActivityIndicator, ViewStyle, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

interface FloatingIconButtonProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  size?: number;
  className?: string;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export const FloatingIconButton = ({
  icon,
  onPress,
  loading = false,
  disabled = false,
  size = 24,
  className = 'bottom-16 right-4',
  style,
  accessibilityLabel,
}: FloatingIconButtonProps) => {
  const { colors } = useTheme();
  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      className={`absolute z-40 ${className}`}
      style={style}
    >
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        accessibilityLabel={accessibilityLabel}
        className="rounded-full bg-primary items-center justify-center border border-outline/40 elevation-8"
        style={{
          width: 52,
          height: 52,
          ...(Platform.OS === 'web'
            ? { boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)' }
            : {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.35,
                shadowRadius: 6,
              }),
        }}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.onPrimary} />
        ) : (
          <MaterialIcons name={icon} size={size} color={colors.onPrimary} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export const FloatingIcon = FloatingIconButton;
