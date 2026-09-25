import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { ActivityIndicator, TextInput, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { getActiveThemeColors } from '../../services/themeEngine';
import { ActionChipRow } from './ActionChipRow';
import { ReferenceContextBadge } from './ReferenceContextBadge';

interface ChatInputBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  isThinking?: boolean;
  gradientColors?: readonly [string, string, string];
  actionChips?: string[];
  onChipPress?: (chip: string) => void;
  onAddContext?: () => void;
  referenceContext?: string | null;
  onClearReference?: () => void;
  bottomInset?: number;
}

function hexToRgba(hex: string, alpha: number) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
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
  const themePreference = useAuthStore((s) => s.themePreference);
  const favoriteEmpire = useAuthStore((s) => s.favoriteEmpire);

  const colors = useMemo(() => {
    if (gradientColors) return gradientColors;
    const active = getActiveThemeColors(themePreference, favoriteEmpire);
    const bg = active.background;
    return [hexToRgba(bg, 0), hexToRgba(bg, 0.95), bg] as const;
  }, [gradientColors, themePreference, favoriteEmpire]);

  return (
    <LinearGradient
      colors={colors as [string, string, string]}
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
          className={`flex-row items-end gap-2 bg-surface-container-low rounded-xl p-1.5 border ${isFocused ? 'border-primary' : 'border-outline'}`}
          style={isFocused ? {
            shadowColor: 'var(--color-primary)',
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
            placeholderTextColor="var(--color-on-surface-subtle)"
            value={value}
            onChangeText={onChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onSubmitEditing={onSubmit}
          />
          <View className="flex-row items-center gap-1 pb-0.5">
            {onAddContext && (
              <TouchableOpacity onPress={onAddContext} className="w-9 h-9 rounded-lg flex items-center justify-center">
                <MaterialIcons name="add-circle-outline" size={22} color="var(--color-primary)" />
              </TouchableOpacity>
            )}
            <TouchableOpacity className="w-9 h-9 rounded-lg flex items-center justify-center">
              <MaterialIcons name="mic" size={20} color="var(--color-on-surface-variant)" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSubmit}
              disabled={isThinking}
              className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-all ${isThinking ? 'bg-surface-container border border-outline' : 'bg-surface-container-high border border-primary/40'}`}
            >
              {isThinking ? (
                <ActivityIndicator size="small" color="var(--color-primary)" />
              ) : (
                <MaterialIcons name="arrow-upward" size={20} color="var(--color-primary)" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};
