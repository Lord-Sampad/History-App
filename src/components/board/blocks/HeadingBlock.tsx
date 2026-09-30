import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { useTheme } from '../../../context/ThemeContext';

interface HeadingBlockProps {
  id: string;
  content: { text?: string; act?: string; sectionId?: string };
  isCompleted: boolean;
}

export const HeadingBlock = React.memo(function HeadingBlock({
  id,
  content,
  isCompleted,
}: HeadingBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);
  const text = content.text || '';
  const act = content.act || '';

  if (isCompleted) {
    if (!text.trim() && !act.trim()) return null;
    return (
      <View className="mt-4 mb-2">
        {act ? (
          <View className="flex-row items-center gap-2 mb-1.5">
            <Text
              className="text-[11px] font-semibold text-primary uppercase tracking-wider"
              style={typography.medium}
            >
              {act}
            </Text>
            <View className="h-[1px] flex-1 bg-outline/30" />
          </View>
        ) : null}
        {text ? (
          <Text
            className="text-2xl font-bold text-on-surface tracking-tight"
            style={typography.serif}
          >
            {text}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View className="space-y-1.5">
      <TextInput
        value={act}
        onChangeText={(val) => updateBlock(id, { ...content, act: val })}
        placeholder="Act / Era Marker (e.g. Act I • 45–44 BCE)"
        placeholderTextColor={colors.onSurfaceSubtle}
        className="text-xs font-semibold text-primary uppercase tracking-wider bg-surface-container px-3 py-1.5 rounded-lg border border-outline/40 outline-none"
      />
      <TextInput
        value={text}
        onChangeText={(val) => updateBlock(id, { ...content, text: val })}
        placeholder="Section Heading..."
        placeholderTextColor={colors.onSurfaceSubtle}
        className="text-xl font-bold text-on-surface bg-surface-container px-3 py-2.5 rounded-lg border border-outline/50 outline-none"
        style={typography.serif as any}
      />
    </View>
  );
});
