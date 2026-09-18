import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { typography } from '../../constants/typography';

interface ChatInputBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  isThinking?: boolean;
  gradientColors: readonly [string, string, string];
  actionChips?: string[];
  onChipPress?: (chip: string) => void;
}

export const ChatInputBar = ({
  value,
  onChangeText,
  onSubmit,
  isThinking = false,
  gradientColors,
  actionChips = [],
  onChipPress,
}: ChatInputBarProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <LinearGradient 
      colors={gradientColors as [string, string, string]}
      locations={[0, 0.6, 1]}
      className="pt-10 px-4 pb-4 -mt-10"
      pointerEvents="box-none"
    >
      <View className="flex-col gap-2.5">
        {actionChips.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {actionChips.map((chip, idx) => (
              <TouchableOpacity 
                key={idx}
                onPress={() => onChipPress && onChipPress(chip)}
                className="px-3 py-1.5 rounded-full bg-surface-container/60 border border-outline/40 mr-2"
              >
                <Text className="text-on-surface-variant text-[11px]" style={typography.medium}>{chip}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <View 
          className={`flex-row items-center gap-2 bg-surface-container-low rounded-lg p-1.5 border ${isFocused ? 'border-primary' : 'border-outline/40'}`}
          style={isFocused ? {
            shadowColor: '#c5a059',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 1,
            elevation: 2
          } : {}}
        >
          <View className="pl-2 flex items-center justify-center opacity-80">
            <MaterialIcons name="auto-awesome" size={20} color="#e9c176" />
          </View>
          <TextInput
            className="flex-1 bg-transparent text-on-surface px-2 py-1 outline-none"
            style={[{ outlineStyle: 'none' } as any, typography.regular]}
            placeholder="Ask about any historical event..."
            placeholderTextColor="#9a8f80"
            value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onSubmitEditing={onSubmit}
        />
        <View className="flex-row items-center gap-1">
          <TouchableOpacity className="w-9 h-9 rounded-lg flex items-center justify-center">
            <MaterialIcons name="mic" size={20} color="#d1c5b4" />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={onSubmit}
            disabled={isThinking}
            className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-sm ${isThinking ? 'bg-surface-container border border-outline' : 'bg-primary-container'}`}
          >
            {isThinking ? (
              <ActivityIndicator size="small" color="#e9c176" />
            ) : (
              <MaterialIcons name="arrow-upward" size={20} color="#4e3700" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
};
