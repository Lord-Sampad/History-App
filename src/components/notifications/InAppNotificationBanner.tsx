import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useInAppNotificationStore } from '../../store/useInAppNotificationStore';
import { useTheme } from '../../context/ThemeContext';
import { typography } from '../../constants/typography';

export function InAppNotificationBanner() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const currentNotification = useInAppNotificationStore((s) => s.currentNotification);
  const dismissNotification = useInAppNotificationStore((s) => s.dismissNotification);

  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (currentNotification) {
      // Animate Entrance
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 15,
          stiffness: 150,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      // Schedule Auto-Close
      const duration = currentNotification.durationMs || 3500;
      timerRef.current = setTimeout(() => {
        handleDismiss();
      }, duration);
    } else {
      // Animate Exit
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -120,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [currentNotification]);

  const handleDismiss = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -120,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      dismissNotification(currentNotification?.id);
    });
  };

  if (!currentNotification) return null;

  const iconName = currentNotification.icon || 'notifications-active';

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: Math.max(insets.top, 12) + (Platform.OS === 'web' ? 16 : 8),
        left: 16,
        right: 16,
        zIndex: 9999,
        transform: [{ translateY }],
        opacity,
      }}
      pointerEvents="box-none"
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleDismiss}
        className="flex-row items-center p-3.5 rounded-2xl border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: colors.surfaceContainer,
          borderColor: colors.outline,
        }}
      >
        {/* Accent Left Edge Glow */}
        <View
          className="absolute left-0 top-0 bottom-0 w-1.5"
          style={{ backgroundColor: colors.primary }}
        />

        {/* Icon Circle */}
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3 ml-1"
          style={{
            backgroundColor: `${colors.primary}18`,
            borderColor: `${colors.primary}40`,
            borderWidth: 1,
          }}
        >
          <MaterialIcons name={iconName} size={20} color={colors.primary} />
        </View>

        {/* Content */}
        <View className="flex-1 mr-2">
          <Text
            className="text-xs tracking-wide"
            style={[{ color: colors.primary }, typography.semiBold]}
            numberOfLines={1}
          >
            {currentNotification.title}
          </Text>
          <Text
            className="text-[11px] text-on-surface-variant mt-0.5"
            style={typography.regular}
            numberOfLines={2}
          >
            {currentNotification.message}
          </Text>
        </View>

        {/* Dismiss Button */}
        <TouchableOpacity
          onPress={handleDismiss}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className="p-1 rounded-full bg-surface-container-high/60"
        >
          <MaterialIcons name="close" size={14} color={colors.primary} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}
