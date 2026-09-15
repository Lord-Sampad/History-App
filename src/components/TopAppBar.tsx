import { Text, TouchableOpacity, View } from 'react-native';
import { ExhibitsIcon, HistoryIcon, UndoIcon } from './Icons';

interface TopAppBarProps {
  title: string;
  onCalendarPress?: () => void;
  onRevertPress?: () => void;
}

export function TopAppBar({ title, onCalendarPress, onRevertPress }: TopAppBarProps) {
  return (
    <View className="h-16 flex-row items-center justify-between px-4 bg-surface border-b border-outline-variant">
      <View className="flex-row items-center gap-3">
        <HistoryIcon size={24} color="var(--color-primary)" />
        <Text 
          className="text-lg text-on-surface tracking-widest"
          style={{ fontFamily: 'PlayfairDisplay_600SemiBold' }}
        >
          {title}
        </Text>
      </View>
      <View className="flex-row items-center gap-2">
        <TouchableOpacity className="p-2" onPress={onRevertPress}>
          <UndoIcon size={24} color="var(--color-on-surface-variant)" />
        </TouchableOpacity>
        <TouchableOpacity className="p-2" onPress={onCalendarPress}>
          <ExhibitsIcon size={24} color="var(--color-on-surface-variant)" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
