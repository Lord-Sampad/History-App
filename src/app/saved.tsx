import React, { useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { TopAppBar } from '../components/layout/TopAppBar';
import { BoardCard } from '../components/saved/BoardCard';
import { useBoardStore } from '../store/useBoardStore';
import { typography } from '../constants/typography';
import { useTheme } from '../context/ThemeContext';

export default function Saved() {
  const { colors } = useTheme();
  const router = useRouter();
  const boards = useBoardStore((s) => s.boards);
  const createNewBoard = useBoardStore((s) => s.createNewBoard);

  const boardList = useMemo(() => {
    return Object.values(boards).sort(
      (a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt)
    );
  }, [boards]);

  const handleCreateNewBoard = useCallback(() => {
    const newId = createNewBoard();
    router.push(`/board/${newId}` as any);
  }, [createNewBoard, router]);

  return (
    <View className="flex-1 bg-transparent">
      <TopAppBar title="ARCHIVAL PRESENTATIONS" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Create Board Hero Banner */}
        <TouchableOpacity
          onPress={handleCreateNewBoard}
          activeOpacity={0.85}
          className="p-4 rounded-xl bg-surface-container-low border border-dashed border-primary/60 mb-5 flex-row items-center justify-between shadow-md"
        >
          <View className="flex-1 pr-3">
            <View className="flex-row items-center gap-1.5 mb-1">
              <View className="w-2 h-2 rounded-full bg-primary" />
              <Text className="text-[10px] font-bold text-primary uppercase tracking-widest">
                Creator Studio
              </Text>
            </View>
            <Text className="text-base font-bold text-on-surface" style={typography.serif}>
              Create History Presentation
            </Text>
            <Text className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
              Compose multimedia historical narratives, timeline badges, cards, and export into Article Mode.
            </Text>
          </View>

          <View className="w-11 h-11 rounded-full bg-primary items-center justify-center shadow-lg">
            <MaterialIcons name="add" size={24} color={colors.onPrimary} />
          </View>
        </TouchableOpacity>

        {/* Boards List */}
        {boardList.length > 0 ? (
          <View>
            <View className="mb-4 px-0.5">
              <Text
                className="text-primary text-[10px] uppercase tracking-widest font-semibold"
                style={typography.semiBold}
              >
                Archival Records
              </Text>
              <Text className="text-xl font-bold text-on-surface" style={typography.serif}>
                Your Presentations ({boardList.length})
              </Text>
            </View>
            {boardList.map((board) => (
              <BoardCard key={board.id} board={board} />
            ))}
          </View>
        ) : (
          <View className="items-center justify-center p-8 bg-surface-container-low rounded-2xl border border-outline mt-2">
            <View className="w-14 h-14 rounded-full bg-surface-container items-center justify-center border border-outline mb-3">
              <MaterialIcons name="dashboard-customize" size={28} color={colors.primary} />
            </View>
            <Text className="text-base font-semibold text-on-surface" style={typography.serif}>
              No Presentations Created Yet
            </Text>
            <Text className="text-xs text-on-surface-variant text-center max-w-xs mt-1.5 leading-relaxed">
              Tap above to build your first Notion-style historical presentation board.
            </Text>
            <TouchableOpacity
              onPress={handleCreateNewBoard}
              className="mt-4 px-4 py-2 rounded-lg bg-primary flex-row items-center gap-1.5"
            >
              <MaterialIcons name="add" size={16} color={colors.onPrimary} />
              <Text className="text-xs font-semibold text-on-primary">
                Create Presentation
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
