import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { useTheme } from '../../../context/ThemeContext';

interface SubHeadingBlockProps {
  id: string;
  content: { text?: string };
  isCompleted: boolean;
}

export const SubHeadingBlock = React.memo(function SubHeadingBlock({
  id,
  content,
  isCompleted,
}: SubHeadingBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);
  const text = content.text || '';

  if (isCompleted) {
    if (!text.trim()) return null;
    return (
      <Text
        className="text-lg text-primary font-semibold mt-3 mb-1"
        style={typography.medium}
      >
        {text}
      </Text>
    );
  }

  return (
    <TextInput
      value={text}
      onChangeText={(val) => updateBlock(id, { text: val })}
      placeholder="Sub-heading..."
      placeholderTextColor={colors.onSurfaceSubtle}
      className="text-base text-on-surface bg-surface-container px-3 py-2 rounded-lg border border-outline/50 outline-none"
      style={typography.medium as any}
    />
  );
});
