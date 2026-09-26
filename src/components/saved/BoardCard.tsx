import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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

  const blockCount = board.blocks?.length || 0;
  const isArticle = board.isCompleted;

  return (
    <TouchableOpacity
      onPress={handleOpen}
      activeOpacity={0.88}
      className="group rounded-2xl overflow-hidden border border-outline/30 bg-surface-container-low shadow-xl mb-4"
    >
      <View className="relative h-44 w-full overflow-hidden bg-surface-container-high">
        {board.coverImage ? (
          <Image
            source={{ uri: board.coverImage }}
            className="w-full h-full"
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        ) : (
          <View className="w-full h-full items-center justify-center bg-surface-container">
            <MaterialIcons name="auto-stories" size={40} color="var(--color-primary)" />
          </View>
        )}

        {/* Gradient overlay from bottom */}
        <LinearGradient
          colors={['transparent', 'rgba(10,10,12,0.65)', 'rgba(8,8,10,0.95)']}
          locations={[0.2, 0.65, 0.95]}
          className="absolute inset-0"
        />

        {/* Top Badges */}
        <View className="absolute top-3 left-3 flex-row items-center gap-2">
          <View
            className={`px-2.5 py-1 rounded-full flex-row items-center gap-1 ${
              isArticle
                ? 'bg-primary/20 border border-primary/50'
                : 'bg-surface-container-lowest/90 border border-outline/40'
            }`}
          >
            <MaterialIcons
              name={isArticle ? 'menu-book' : 'edit-note'}
              size={12}
              color="var(--color-primary)"
            />
            <Text className="text-[10px] font-semibold text-primary uppercase tracking-wider">
              {isArticle ? 'Article Mode' : 'Draft Board'}
            </Text>
          </View>

          <View className="px-2.5 py-1 rounded-full bg-surface-container-lowest/80 border border-outline/30">
            <Text className="text-[10px] text-on-surface-subtle font-medium">
              {blockCount} {blockCount === 1 ? 'Block' : 'Blocks'}
            </Text>
          </View>
        </View>

        {/* Top Right Quick Delete Button */}
        <TouchableOpacity
          onPress={handleDelete}
          activeOpacity={0.7}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-surface-container-lowest/85 border border-outline/40 items-center justify-center active:bg-red-950/40"
          accessibilityLabel="Delete presentation board"
        >
          <MaterialIcons name="delete-outline" size={16} color="var(--color-on-surface-variant)" />
        </TouchableOpacity>

        {/* Bottom Details */}
        <View className="absolute bottom-3 left-3 right-3 flex-row items-end justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-primary text-[10px] uppercase tracking-wider font-semibold mb-0.5">
              Historical Presentation
            </Text>
            <Text
              className="text-lg font-bold text-on-surface leading-tight drop-shadow-sm"
              style={typography.serif}
              numberOfLines={1}
            >
              {board.title || 'Untitled Presentation'}
            </Text>
            <Text className="text-on-surface-variant text-xs mt-0.5" numberOfLines={1}>
              Updated {formattedDate}
            </Text>
          </View>

          <View className="px-3 py-1.5 rounded-lg bg-surface-container/90 border border-primary/40 flex-row items-center gap-1.5 shadow-sm">
            <MaterialIcons
              name={isArticle ? 'chrome-reader-mode' : 'edit'}
              size={13}
              color="var(--color-primary)"
            />
            <Text className="text-[11px] font-semibold text-primary">
              {isArticle ? 'Read' : 'Edit'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
});
