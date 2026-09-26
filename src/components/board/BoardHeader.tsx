import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBoardStore } from '../../store/useBoardStore';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface BoardHeaderProps {
  onOpenAddModal?: () => void;
}

export const BoardHeader = React.memo(function BoardHeader({
  onOpenAddModal,
}: BoardHeaderProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const currentBoard = useBoardStore((s) => s.currentBoard);
  const lockPresentation = useBoardStore((s) => s.lockPresentation);
  const unlockPresentation = useBoardStore((s) => s.unlockPresentation);
  const saveCurrentBoard = useBoardStore((s) => s.saveCurrentBoard);

  const isCompleted = currentBoard.isCompleted;

  const handleBack = () => {
    saveCurrentBoard();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/saved');
    }
  };

  const handleToggleMode = () => {
    if (isCompleted) {
      unlockPresentation();
    } else {
      lockPresentation();
      saveCurrentBoard();
    }
  };

  if (isCompleted) {
    return (
      <View
        className="flex-row items-center justify-between px-4 py-3 border-b border-appbar-border z-20"
        style={{ backgroundColor: colors.background }}
      >
        {/* Back Button with Label */}
        <TouchableOpacity
          onPress={handleBack}
          className="flex-row items-center gap-2 py-1"
          activeOpacity={0.7}
        >
          <View className="w-8 h-8 rounded-lg bg-surface-container items-center justify-center border border-outline/30">
            <MaterialIcons name="arrow-back" size={18} color="var(--color-on-surface)" />
          </View>
          <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
            Feed
          </Text>
        </TouchableOpacity>

        {/* Top Actions: Audio, Share, Edit */}
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            onPress={() => alert('Starting audio narration of presentation archives...')}
            className="w-9 h-9 rounded-lg bg-surface-container/60 border border-outline/20 items-center justify-center"
            activeOpacity={0.7}
          >
            <MaterialIcons name="headphones" size={19} color="var(--color-on-surface-variant)" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => alert('Historical Presentation link copied to clipboard!')}
            className="w-9 h-9 rounded-lg bg-surface-container/60 border border-outline/20 items-center justify-center"
            activeOpacity={0.7}
          >
            <MaterialIcons name="share" size={19} color="var(--color-on-surface-variant)" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleToggleMode}
            className="w-9 h-9 rounded-lg bg-surface-container/60 border border-outline/20 items-center justify-center"
            activeOpacity={0.7}
          >
            <MaterialIcons name="edit" size={18} color="var(--color-primary)" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View
      className="flex-row items-center justify-between px-4 py-3 border-b border-appbar-border z-10"
      style={{ backgroundColor: colors.background }}
    >
      {/* Back Button */}
      <TouchableOpacity
        onPress={handleBack}
        className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        accessibilityLabel="Go back"
      >
        <MaterialIcons name="arrow-back" size={20} color="var(--color-primary)" />
      </TouchableOpacity>

      {/* Middle Status Indicator */}
      <View className="items-center">
        <Text className="text-xs uppercase tracking-widest text-primary font-bold" style={typography.semiBold}>
          Board Editor
        </Text>
        <Text className="text-[10px] text-on-surface-subtle" numberOfLines={1}>
          Drafting Blocks
        </Text>
      </View>

      {/* Action Buttons */}
      <View className="flex-row items-center gap-1.5">
        <TouchableOpacity
          onPress={handleToggleMode}
          activeOpacity={0.8}
          className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-primary border-primary"
        >
          <MaterialIcons name="publish" size={15} color="var(--color-on-primary)" />
          <Text className="text-xs font-semibold text-on-primary">
            Publish
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});
