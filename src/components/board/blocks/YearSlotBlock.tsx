import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { useTheme } from '../../../context/ThemeContext';

interface YearSlotBlockProps {
  id: string;
  content: { fromYear?: string; toYear?: string };
  isCompleted: boolean;
}

export const YearSlotBlock = React.memo(function YearSlotBlock({
  id,
  content,
  isCompleted,
}: YearSlotBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);
  const fromYear = content.fromYear || '';
  const toYear = content.toYear || '';

  const label = toYear ? `${fromYear} – ${toYear}` : fromYear;

  if (isCompleted) {
    if (!label.trim()) return null;
    return (
      <View className="my-3 items-center justify-center">
        <View className="flex-row items-center gap-2 px-4 py-1.5 rounded-full bg-primary-container/80 border border-primary/40 shadow-sm">
          <MaterialIcons name="schedule" size={15} color={colors.onPrimaryContainer} />
          <Text
            className="text-xs font-bold tracking-widest text-on-primary-container"
            style={typography.semiBold}
          >
            {label}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="space-y-1.5">
      <Text className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
        Timeline Year Slot
      </Text>
      <View className="flex-row items-center gap-2">
        <TextInput
          value={fromYear}
          onChangeText={(val) => updateBlock(id, { fromYear: val })}
          placeholder="From (e.g. 1914 or 44 BC)"
          placeholderTextColor={colors.onSurfaceSubtle}
          className="flex-1 text-xs text-on-surface bg-surface-container px-3 py-2 rounded-lg border border-outline/50 outline-none"
        />

        <Text className="text-on-surface-variant font-bold text-sm">–</Text>

        <TextInput
          value={toYear}
          onChangeText={(val) => updateBlock(id, { toYear: val })}
          placeholder="To (optional, e.g. 1918)"
          placeholderTextColor={colors.onSurfaceSubtle}
          className="flex-1 text-xs text-on-surface bg-surface-container px-3 py-2 rounded-lg border border-outline/50 outline-none"
        />
      </View>
    </View>
  );
});
