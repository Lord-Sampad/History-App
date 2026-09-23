import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { typography } from '../../constants/typography';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';

export const FloatingAIAction = () => {
  const router = useRouter();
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
      className="absolute bottom-24 left-4 right-4 bg-surface-container-high rounded-2xl border border-primary/30 p-4 shadow-xl z-50 flex-row items-center justify-between"
      style={{ elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 }}
    >
      <View className="flex-1 mr-3">
        <View className="flex-row items-center gap-2 mb-1">
          <MaterialIcons name="auto-awesome" size={16} color="#f59e0b" />
          <Text className="text-amber-400 text-xs tracking-widest uppercase" style={typography.semiBold}>Text Selected</Text>
        </View>
        <Text className="text-on-surface-variant text-[11px]" style={typography.regular} numberOfLines={2}>
          {selectedTextForAI}
        </Text>
      </View>
      
      <View className="flex-row items-center gap-2">
        <TouchableOpacity 
          onPress={handleClose}
          className="w-10 h-10 rounded-full bg-rose-500/15 flex items-center justify-center border border-rose-500/35"
          activeOpacity={0.7}
        >
          <MaterialIcons name="close" size={18} color="#fb7185" />
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={handleAskAI}
          className="h-10 px-4 rounded-full bg-purple-600 flex-row items-center justify-center gap-1.5 shadow-md"
          activeOpacity={0.8}
        >
          <Text className="text-white text-xs tracking-wide" style={typography.semiBold}>Ask AI</Text>
          <MaterialIcons name="arrow-forward" size={16} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};
