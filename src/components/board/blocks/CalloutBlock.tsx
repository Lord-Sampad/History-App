import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { useTheme } from '../../../context/ThemeContext';

interface CalloutBlockProps {
  id: string;
  content: {
    time?: string;
    text?: string;
  };
  isCompleted: boolean;
}

export const CalloutBlock = React.memo(function CalloutBlock({
  id,
  content,
  isCompleted,
}: CalloutBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);

  const time = content.time || '11:15 AM • THE SIGNAL';
  const text = content.text || '';

  if (isCompleted) {
    return (
      <View className="border-l-2 border-primary pl-4 py-1.5 my-2.5 space-y-1">
        <Text
          className="text-xs uppercase tracking-wider text-primary font-bold"
          style={typography.medium}
        >
          {time}
        </Text>
        <Text
          className="text-xs text-on-surface-variant leading-relaxed"
          style={typography.regular}
        >
          {text}
        </Text>
      </View>
    );
  }

  return (
    <View className="border-l-2 border-l-primary bg-surface-container-low p-3 pl-4 rounded-r-xl border-y border-r border-outline space-y-2">
      <TextInput
        value={time}
        onChangeText={(val) => updateBlock(id, { ...content, time: val })}
        placeholder="Callout Badge / Timestamp (e.g. 11:15 AM • THE SIGNAL)"
        placeholderTextColor={colors.onSurfaceSubtle}
        className="text-xs font-bold text-primary uppercase tracking-wider bg-surface-container px-2 py-1 rounded outline-none"
      />
      <TextInput
        value={text}
        onChangeText={(val) => updateBlock(id, { ...content, text: val })}
        placeholder="Enter climax or critical callout text..."
        placeholderTextColor={colors.onSurfaceSubtle}
        multiline
        className="text-xs text-on-surface bg-surface-container p-2 rounded outline-none leading-relaxed"
      />
    </View>
  );
});
