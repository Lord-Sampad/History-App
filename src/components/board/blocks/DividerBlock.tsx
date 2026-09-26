import React from 'react';
import { View } from 'react-native';

interface DividerBlockProps {
  id: string;
  isCompleted: boolean;
}

export const DividerBlock = React.memo(function DividerBlock({
  isCompleted,
}: DividerBlockProps) {
  return (
    <View className="my-4 items-center justify-center">
      <View className="w-full h-[1px] bg-outline/40" />
      <View className="w-2 h-2 rotate-45 border border-primary/40 bg-surface-container absolute" />
    </View>
  );
});
