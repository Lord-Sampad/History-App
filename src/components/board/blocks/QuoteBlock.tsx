import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { useTheme } from '../../../context/ThemeContext';

interface QuoteBlockProps {
  id: string;
  content: {
    quote?: string;
    author?: string;
    folio?: string;
    label?: string;
  };
  isCompleted: boolean;
}

export const QuoteBlock = React.memo(function QuoteBlock({
  id,
  content,
  isCompleted,
}: QuoteBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);

  const quote = content.quote || '';
  const author = content.author || '';
  const folio = content.folio || '';
  const label = content.label || 'Historical Epigraph';

  if (isCompleted) {
    return (
      <View className="relative bg-surface-container-low p-5 rounded-xl border border-outline/30 shadow-md my-2">
        <View className="flex-row items-center gap-2 mb-2.5">
          <MaterialIcons name="format-quote" size={20} color={colors.primary} />
          <Text
            className="text-xs uppercase tracking-widest text-primary font-semibold"
            style={typography.medium}
          >
            {label}
          </Text>
        </View>

        <Text
          className="text-lg italic text-on-surface leading-relaxed mb-3"
          style={typography.serif}
        >
          "{quote}"
        </Text>

        {(author || folio) && (
          <View className="flex-row items-center justify-between border-t border-outline/20 pt-2.5">
            <Text className="text-xs text-on-surface-variant" style={typography.regular}>
              {author}
            </Text>
            {folio ? (
              <Text className="text-xs text-primary font-medium" style={typography.medium}>
                {folio}
              </Text>
            ) : null}
          </View>
        )}
      </View>
    );
  }

  return (
    <View className="bg-surface-container-low p-4 rounded-xl border border-outline/40 space-y-3">
      <View className="flex-row items-center gap-2 mb-1">
        <MaterialIcons name="format-quote" size={18} color={colors.primary} />
        <Text className="text-xs uppercase tracking-widest text-primary font-semibold">
          Epigraph / Quote Block
        </Text>
      </View>

      <TextInput
        value={quote}
        onChangeText={(text) => updateBlock(id, { ...content, quote: text })}
        placeholder="Enter quote text..."
        placeholderTextColor={colors.onSurfaceSubtle}
        multiline
        className="w-full bg-surface-container text-on-surface p-3 rounded-lg border border-outline text-sm italic outline-none leading-relaxed"
      />

      <View className="flex-row gap-2">
        <TextInput
          value={author}
          onChangeText={(text) => updateBlock(id, { ...content, author: text })}
          placeholder="Source / Author (e.g. Cicero)"
          placeholderTextColor={colors.onSurfaceSubtle}
          className="flex-1 bg-surface-container text-on-surface px-3 py-2 rounded-lg border border-outline text-xs outline-none"
        />
        <TextInput
          value={folio}
          onChangeText={(text) => updateBlock(id, { ...content, folio: text })}
          placeholder="Folio / Chapter"
          placeholderTextColor={colors.onSurfaceSubtle}
          className="w-32 bg-surface-container text-on-surface px-3 py-2 rounded-lg border border-outline text-xs outline-none"
        />
      </View>
    </View>
  );
});
