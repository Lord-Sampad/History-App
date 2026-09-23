import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, TextInput, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { ActionChipRow } from './ActionChipRow';
import { ReferenceContextBadge } from './ReferenceContextBadge';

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
        <ActionChipRow chips={actionChips} onChipPress={onChipPress ?? (() => {})} />

        {referenceContext && (
          <ReferenceContextBadge text={referenceContext} onClear={onClearReference ?? (() => {})} />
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
            <MaterialIcons name="auto-awesome" size={20} color="#f59e0b" />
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
              <TouchableOpacity onPress={onAddContext} className="w-9 h-9 rounded-lg flex items-center justify-center bg-sky-500/10 border border-sky-500/20">
                <MaterialIcons name="add-circle-outline" size={20} color="#38bdf8" />
              </TouchableOpacity>
            )}
            <TouchableOpacity className="w-9 h-9 rounded-lg flex items-center justify-center bg-orange-500/10 border border-orange-500/20">
              <MaterialIcons name="mic" size={20} color="#fb923c" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSubmit}
              disabled={isThinking || !value.trim()}
              className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-all ${
                isThinking || !value.trim()
                  ? 'bg-surface-container border border-outline/30'
                  : 'bg-amber-500 border border-amber-300/50 shadow-md'
              }`}
            >
              {isThinking ? (
                <ActivityIndicator size="small" color="#f59e0b" />
              ) : (
                <MaterialIcons name="arrow-upward" size={20} color={!value.trim() ? '#8a7f72' : '#151515'} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};
