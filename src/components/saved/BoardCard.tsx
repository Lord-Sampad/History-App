import React from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PresentationBoard, useBoardStore } from '../../store/useBoardStore';
import { CuratedArchiveCard } from '../cards/CuratedArchiveCard';
import { useTheme } from '../../context/ThemeContext';

interface BoardCardProps {
  board: PresentationBoard;
}

export const BoardCard = React.memo(function BoardCard({ board }: BoardCardProps) {
  const router = useRouter();
  const deleteBoard = useBoardStore((s) => s.deleteBoard);
  const { colors } = useTheme();

  const formattedDate = new Date(board.updatedAt || board.createdAt).toLocaleDateString(
    undefined,
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  const blockCount = board.blocks?.length || 0;
  const isArticle = board.isCompleted;

  return (
    <CuratedArchiveCard
      coverImage={board.coverImage}
      fallbackIcon="auto-stories"
      badgeIcon={isArticle ? 'menu-book' : 'edit-note'}
      badgeText={isArticle ? 'Article Mode' : 'Draft Board'}
      badgeHighlight={isArticle}
      countText={`${blockCount} ${blockCount === 1 ? 'Block' : 'Blocks'}`}
      topActionIcon="delete-outline"
      topActionLabel="Delete presentation board"
      onTopActionPress={(e) => {
        e?.stopPropagation?.();
        deleteBoard(board.id);
      }}
      categoryLabel="Historical Presentation"
      title={board.title || 'Untitled Presentation'}
      subtitle={`Updated ${formattedDate}`}
      onPress={() => router.push(`/board/${board.id}` as any)}
      bottomAction={
        <View className="px-3 py-1.5 rounded-lg bg-surface-container/90 border border-primary/40 flex-row items-center gap-1.5 shadow-sm">
          <MaterialIcons
            name={isArticle ? 'chrome-reader-mode' : 'edit'}
            size={13}
            color={colors.primary}
          />
          <Text className="text-[11px] font-semibold text-primary">
            {isArticle ? 'Read' : 'Edit'}
          </Text>
        </View>
      }
    />
  );
});
