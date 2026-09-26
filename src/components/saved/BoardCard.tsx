import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PresentationBoard, useBoardStore } from '../../store/useBoardStore';
import { typography } from '../../constants/typography';

interface BoardCardProps {
  board: PresentationBoard;
}

export const BoardCard = React.memo(function BoardCard({ board }: BoardCardProps) {
  const router = useRouter();
  const deleteBoard = useBoardStore((s) => s.deleteBoard);

  const handleOpen = () => {
    router.push(`/board/${board.id}` as any);
  };

  const handleDelete = (e: any) => {
    e?.stopPropagation?.();
    deleteBoard(board.id);
  };

  const formattedDate = new Date(board.updatedAt || board.createdAt).toLocaleDateString(
    undefined,
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  return (
    <TouchableOpacity
      onPress={handleOpen}
      activeOpacity={0.8}
      className="p-4 rounded-xl bg-surface-container border border-outline hover:border-primary/50 shadow-md mb-3 flex-row gap-3.5 items-center relative overflow-hidden"
    >
      {/* Cover Image Thumbnail or Icon Placeholder */}
      <View className="w-16 h-16 rounded-lg bg-surface-container-high overflow-hidden border border-outline/40 items-center justify-center">
        {board.coverImage ? (
          <Image
            source={{ uri: board.coverImage }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <MaterialIcons name="auto-stories" size={24} color="var(--color-primary)" />
        )}
      </View>

      {/* Info Body */}
      <View className="flex-1 pr-2">
        <View className="flex-row items-center gap-2 mb-1">
          {board.isCompleted ? (
            <View className="px-2 py-0.5 rounded-full bg-primary/15 border border-primary/30">
              <Text className="text-[9px] font-bold text-primary uppercase tracking-wider">
                Article Mode
              </Text>
            </View>
          ) : (
            <View className="px-2 py-0.5 rounded-full bg-surface-container-high border border-outline/50">
              <Text className="text-[9px] font-medium text-on-surface-variant uppercase tracking-wider">
                Draft
              </Text>
            </View>
          )}
          <Text className="text-[10px] text-on-surface-subtle">
            {board.blocks?.length || 0} blocks
          </Text>
        </View>

        <Text
          className="text-base font-bold text-on-surface leading-tight"
          style={typography.serif}
          numberOfLines={1}
        >
          {board.title || 'Untitled Presentation'}
        </Text>

        <Text className="text-[11px] text-on-surface-variant mt-0.5">
          Updated {formattedDate}
        </Text>
      </View>

      {/* Delete Action Button */}
      <TouchableOpacity
        onPress={handleDelete}
        className="w-8 h-8 rounded-full items-center justify-center bg-surface-container-high border border-outline/30 hover:bg-red-950/30"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityLabel="Delete presentation board"
      >
        <MaterialIcons name="delete-outline" size={16} color="var(--color-on-surface-variant)" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
});
