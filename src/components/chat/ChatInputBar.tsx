import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';

interface ChatInputBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  isThinking?: boolean;
  gradientColors: readonly [string, string, string];
  actionChips?: string[];
  onChipPress?: (chip: string) => void;
  onAddContext?: () => void;
  referenceContext?: string | null;
  onClearReference?: () => void;
  bottomInset?: number;
}

export const ChatInputBar = ({
  value,
  onChangeText,
  onSubmit,
  isThinking = false,
  gradientColors,
  actionChips = [],
  onChipPress,
  onAddContext,
  referenceContext,
  onClearReference,
  bottomInset = 16,
}: ChatInputBarProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [inputHeight, setInputHeight] = useState(40);

  return (
    <LinearGradient
      colors={gradientColors as [string, string, string]}
      locations={[0, 0.7, 1]}
      className="pt-24 px-4 -mt-24"
      pointerEvents="box-none"
      style={{ paddingBottom: bottomInset }}
    >
      <View className="flex-col gap-2.5">
        {actionChips.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {actionChips.map((chip, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => onChipPress && onChipPress(chip)}
                className="mr-2 rounded-full border border-primary/40 bg-surface-container-high px-3.5 py-1.5 flex-row items-center justify-center shadow-sm"
              >
                <Text className="text-primary text-[11px] tracking-wide" style={typography.semiBold}>{chip}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {referenceContext && (
          <View className="flex-row items-center justify-between bg-surface-container rounded-lg p-2.5 mx-1 border border-outline/30 mb-1">
            <View className="flex-1 mr-2">
              <Text className="text-[10px] text-primary uppercase mb-0.5 tracking-wider font-semibold">Referencing Archive</Text>
              <Text className="text-on-surface-variant text-xs" numberOfLines={2}>{referenceContext}</Text>
            </View>
            <TouchableOpacity onPress={onClearReference} className="p-1.5 rounded-full bg-surface-container-high border border-outline/20">
              <MaterialIcons name="close" size={14} color="#d1c5b4" />
            </TouchableOpacity>
          </View>
        )}

        <View
          className={`flex-row items-end gap-2 bg-surface-container-low rounded-xl p-1.5 border ${isFocused ? 'border-primary' : 'border-on-surface-subtle'}`}
          style={isFocused ? {
            shadowColor: '#e9c176',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.4,
            shadowRadius: 12,
            elevation: 8
          } : {}}
        >
          <View className="pl-2 pb-2.5 flex items-center justify-center">
            <MaterialIcons name="auto-awesome" size={20} color="var(--color-primary)" />
          </View>
          <TextInput
            className="flex-1 bg-transparent text-on-surface px-2 py-2 outline-none"
            multiline={true}
            onContentSizeChange={(e) => {
              setInputHeight(Math.min(120, Math.max(40, e.nativeEvent.contentSize.height)));
            }}
            style={[{ outlineStyle: 'none', textAlignVertical: 'top', height: value ? inputHeight : 40 } as any, typography.regular]}
            placeholder="Ask about any historical event..."
            placeholderTextColor="#9a8f80"
            value={value}
            onChangeText={onChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onSubmitEditing={onSubmit}
          />
          <View className="flex-row items-center gap-1 pb-0.5">
            {onAddContext && (
              <TouchableOpacity onPress={onAddContext} className="w-9 h-9 rounded-lg flex items-center justify-center">
                <MaterialIcons name="add-circle-outline" size={22} color="#e9c176" />
              </TouchableOpacity>
            )}
            <TouchableOpacity className="w-9 h-9 rounded-lg flex items-center justify-center">
              <MaterialIcons name="mic" size={20} color="#d1c5b4" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSubmit}
              disabled={isThinking}
              className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-all ${isThinking ? 'bg-surface-container border border-outline' : 'bg-surface-container-high border border-primary/30'}`}
            >
              {isThinking ? (
                <ActivityIndicator size="small" color="#e9c176" />
              ) : (
                <MaterialIcons name="arrow-upward" size={20} color="#e9c176" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};
