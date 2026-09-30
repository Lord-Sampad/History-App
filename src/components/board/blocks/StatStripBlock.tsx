import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { useTheme } from '../../../context/ThemeContext';

interface StatItem {
  value: string;
  label: string;
  sub?: string;
}

interface StatStripBlockProps {
  id: string;
  content: {
    stats?: StatItem[];
  };
  isCompleted: boolean;
}

export const StatStripBlock = React.memo(function StatStripBlock({
  id,
  content,
  isCompleted,
}: StatStripBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);

  const stats: StatItem[] = content.stats && content.stats.length > 0 ? content.stats : [
    { value: '~900', label: 'Senate Assembly', sub: 'Enlarged body' },
    { value: '60+', label: 'Conspirators', sub: 'Known as Liberatores' },
  ];

  if (isCompleted) {
    return (
      <View className="flex-row gap-3 my-2">
        {stats.map((stat, idx) => (
          <View
            key={idx}
            className="flex-1 bg-surface-container-low p-3.5 rounded-xl border border-outline/25 shadow-sm"
          >
            <Text
              className="text-[11px] text-on-surface-variant uppercase tracking-wider font-semibold mb-0.5"
              style={typography.medium}
              numberOfLines={1}
            >
              {stat.label}
            </Text>
            <Text
              className="text-2xl text-primary font-bold"
              style={typography.serif}
            >
              {stat.value}
            </Text>
            {stat.sub ? (
              <Text
                className="text-[11px] text-on-surface-variant mt-0.5"
                style={typography.regular}
                numberOfLines={1}
              >
                {stat.sub}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    );
  }

  const updateStatItem = (index: number, key: keyof StatItem, val: string) => {
    const updated = [...stats];
    updated[index] = { ...updated[index], [key]: val };
    updateBlock(id, { ...content, stats: updated });
  };

  const addStatItem = () => {
    updateBlock(id, {
      ...content,
      stats: [...stats, { value: '100', label: 'Metric', sub: 'Details' }],
    });
  };

  const removeStatItem = (index: number) => {
    if (stats.length <= 1) return;
    const updated = stats.filter((_, i) => i !== index);
    updateBlock(id, { ...content, stats: updated });
  };

  return (
    <View className="bg-surface-container-low p-3.5 rounded-xl border border-outline/40 space-y-3">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <MaterialIcons name="analytics" size={16} color={colors.primary} />
          <Text className="text-xs uppercase tracking-wider text-primary font-semibold">
            Metric Stat Strip
          </Text>
        </View>
        {stats.length < 3 && (
          <TouchableOpacity onPress={addStatItem} className="px-2 py-1 rounded bg-surface-container">
            <Text className="text-[11px] text-primary font-semibold">+ Add Metric</Text>
          </TouchableOpacity>
        )}
      </View>

      <View className="space-y-2">
        {stats.map((stat, idx) => (
          <View key={idx} className="flex-row gap-2 items-center bg-surface-container p-2 rounded-lg border border-outline">
            <TextInput
              value={stat.value}
              onChangeText={(text) => updateStatItem(idx, 'value', text)}
              placeholder="e.g. ~900"
              placeholderTextColor={colors.onSurfaceSubtle}
              className="w-20 text-on-surface font-bold text-sm bg-surface-container-high px-2 py-1 rounded border border-outline text-center"
            />
            <TextInput
              value={stat.label}
              onChangeText={(text) => updateStatItem(idx, 'label', text)}
              placeholder="Label"
              placeholderTextColor={colors.onSurfaceSubtle}
              className="flex-1 text-on-surface text-xs bg-surface-container-high px-2 py-1 rounded border border-outline"
            />
            <TextInput
              value={stat.sub || ''}
              onChangeText={(text) => updateStatItem(idx, 'sub', text)}
              placeholder="Subtitle"
              placeholderTextColor={colors.onSurfaceSubtle}
              className="flex-1 text-on-surface text-xs bg-surface-container-high px-2 py-1 rounded border border-outline"
            />
            {stats.length > 1 && (
              <TouchableOpacity onPress={() => removeStatItem(idx)} className="p-1">
                <MaterialIcons name="close" size={16} color={colors.error} />
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>
    </View>
  );
});
