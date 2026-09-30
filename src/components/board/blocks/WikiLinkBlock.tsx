import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { useTheme } from '../../../context/ThemeContext';

interface WikiLinkBlockProps {
  id: string;
  content: { pageTitle?: string; displayText?: string };
  isCompleted: boolean;
}

export const WikiLinkBlock = React.memo(function WikiLinkBlock({
  id,
  content,
  isCompleted,
}: WikiLinkBlockProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const updateBlock = useBoardStore((s) => s.updateBlock);
  const pageTitle = content.pageTitle || '';
  const displayText = content.displayText || '';

  const label = displayText.trim() || pageTitle;

  const handlePressLink = () => {
    if (pageTitle.trim()) {
      router.push(`/wiki/${encodeURIComponent(pageTitle.trim())}`);
    }
  };

  if (isCompleted) {
    if (!pageTitle.trim()) return null;
    return (
      <TouchableOpacity
        onPress={handlePressLink}
        activeOpacity={0.7}
        className="my-2.5 p-3 rounded-xl bg-surface-container/60 border border-primary/30 flex-row items-center justify-between"
      >
        <View className="flex-row items-center gap-2.5 flex-1 pr-2">
          <View className="w-8 h-8 rounded-lg bg-primary/10 items-center justify-center border border-primary/20">
            <MaterialIcons name="auto-stories" size={18} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-[10px] uppercase font-semibold text-primary tracking-wider">
              Codex Reference
            </Text>
            <Text
              className="text-sm font-semibold text-on-surface underline decoration-primary decoration-1"
              style={typography.medium}
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>
        </View>

        <MaterialIcons name="arrow-forward-ios" size={14} color={colors.primary} />
      </TouchableOpacity>
    );
  }

  return (
    <View className="space-y-2">
      <Text className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
        Wikipedia Codex Reference
      </Text>

      <TextInput
        value={pageTitle}
        onChangeText={(val) => updateBlock(id, { pageTitle: val })}
        placeholder="Exact Wikipedia Article Title (e.g. Julius Caesar)..."
        placeholderTextColor={colors.onSurfaceSubtle}
        className="text-xs text-on-surface bg-surface-container px-3 py-2 rounded-lg border border-outline/50 outline-none"
      />

      <TextInput
        value={displayText}
        onChangeText={(val) => updateBlock(id, { displayText: val })}
        placeholder="Custom Display Text (optional, e.g. Read about Julius Caesar)..."
        placeholderTextColor={colors.onSurfaceSubtle}
        className="text-xs text-on-surface bg-surface-container px-3 py-2 rounded-lg border border-outline/40 outline-none"
      />
    </View>
  );
});
