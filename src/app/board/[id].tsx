import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BoardScreenContent } from '../../components/board/BoardScreenContent';
import { useTheme } from '../../context/ThemeContext';

export default function BoardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <BoardScreenContent boardId={id} />
    </View>
  );
}
