import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBoardStore, BlockType } from '../../store/useBoardStore';
import { useTheme } from '../../context/ThemeContext';

interface BlockWrapperProps {
  id: string;
  type: BlockType;
  isCompleted: boolean;
  children: React.ReactNode;
}

const TYPE_LABELS: Record<BlockType, string> = {
  cover: 'Cover',
  heading: 'Heading',
  'sub-heading': 'Sub-heading',
  paragraph: 'Paragraph',
  divider: 'Divider',
  image: 'Image',
  card: 'Card',
  'year-slot': 'Timeline Badge',
  'wiki-link': 'Wiki Codex Link',
  quote: 'Epigraph / Quote',
  'stat-strip': 'Metric Stat Strip',
  'artifact-carousel': 'Artifact Carousel',
  callout: 'Moment Callout',
  'dramatis-personae': 'Dramatis Personae',
};

export const BlockWrapper = React.memo(function BlockWrapper({
  id,
  type,
  isCompleted,
  children,
}: BlockWrapperProps) {
  const { colors } = useTheme();
  const removeBlock = useBoardStore((s) => s.removeBlock);
  const moveBlock = useBoardStore((s) => s.moveBlock);

  // In Article Mode, render pure content with zero editorial chrome
  if (isCompleted) {
    return <View className="my-2">{children}</View>;
  }

  return (
    <View className="my-2.5 p-3 rounded-xl border border-outline bg-surface-container-low relative group">
      {/* Edit Header Bar: Type badge and reorder / delete controls */}
      <View className="flex-row items-center justify-between mb-2 pb-1.5 border-b border-outline/30">
        <View className="flex-row items-center gap-1.5">
          <View className="w-1.5 h-1.5 rounded-full bg-primary" />
          <Text className="text-[10px] uppercase tracking-wider font-semibold text-primary">
            {TYPE_LABELS[type] || type}
          </Text>
        </View>

        <View className="flex-row items-center gap-1">
          <TouchableOpacity
            onPress={() => moveBlock(id, 'up')}
            className="w-6 h-6 rounded items-center justify-center bg-surface-container border border-outline/40"
            accessibilityLabel="Move block up"
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <MaterialIcons name="keyboard-arrow-up" size={16} color={colors.onSurfaceVariant} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => moveBlock(id, 'down')}
            className="w-6 h-6 rounded items-center justify-center bg-surface-container border border-outline/40"
            accessibilityLabel="Move block down"
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <MaterialIcons name="keyboard-arrow-down" size={16} color={colors.onSurfaceVariant} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => removeBlock(id)}
            className="w-6 h-6 rounded items-center justify-center bg-red-950/40 border border-red-500/30 ml-1"
            accessibilityLabel="Delete block"
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <MaterialIcons name="delete-outline" size={14} color="#f87171" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Block Content */}
      <View>{children}</View>
    </View>
  );
});
