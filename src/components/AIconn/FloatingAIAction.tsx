import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { typography } from '../../constants/typography';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { useTheme } from '../../context/ThemeContext';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const FloatingAIAction = () => {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const selectedTextForAI = useUIStore((state) => state.selectedTextForAI);
  const setSelectedTextForAI = useUIStore((state) => state.setSelectedTextForAI);
  const startNewSession = useChatStore((state) => state.startNewSession);

  if (!selectedTextForAI) return null;

  const handleAskAI = () => {
    const textToPass = selectedTextForAI;
    setSelectedTextForAI(null); // Close the popup
    startNewSession(undefined, textToPass || undefined); // Create new chat with reference context
    router.push({ pathname: '/archive/chat' });
  };

  const handleClose = () => {
    setSelectedTextForAI(null);
  };

  return (
    <Animated.View 
      entering={FadeInDown.springify().damping(20).stiffness(200)}
      exiting={FadeOutDown.duration(200)}
      className="absolute left-4 right-4 bg-surface-container-high rounded-2xl border border-primary/30 p-4 shadow-xl z-50 flex-row items-center justify-between"
      style={{ bottom: 84 + insets.bottom, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 }}
    >
      <View className="flex-1 mr-3">
        <View className="flex-row items-center gap-2 mb-1">
          <MaterialIcons name="auto-awesome" size={16} color={colors.primary} />
          <Text className="text-primary text-xs tracking-widest uppercase" style={typography.semiBold}>Text Selected</Text>
        </View>
        <Text className="text-on-surface-variant text-[11px]" style={typography.regular} numberOfLines={2}>
          {selectedTextForAI}
        </Text>
      </View>
      
      <View className="flex-row items-center gap-2">
        <TouchableOpacity 
          onPress={handleClose}
          className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center border border-outline/30"
        >
          <MaterialIcons name="close" size={20} color={colors.onSurfaceVariant} />
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={handleAskAI}
          className="h-10 px-4 rounded-full bg-primary flex-row items-center justify-center gap-1.5"
        >
          <Text className="text-on-primary text-xs tracking-wide" style={typography.semiBold}>Ask AI</Text>
          <MaterialIcons name="arrow-forward" size={16} color={colors.onPrimary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};
