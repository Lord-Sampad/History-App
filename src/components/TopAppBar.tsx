import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ExhibitsIcon, HistoryIcon, UndoIcon } from './Icons';

interface TopAppBarProps {
  title: string;
  onCalendarPress?: () => void;
  onRevertPress?: () => void;
}

export function TopAppBar({ title, onCalendarPress, onRevertPress }: TopAppBarProps) {
  return (
    <View style={styles.appBar}>
      <View style={styles.leftSection}>
        <HistoryIcon size={24} color="var(--color-primary)" />
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.rightSection}>
        <TouchableOpacity style={styles.iconButton} onPress={onRevertPress}>
          <UndoIcon size={24} color="var(--color-on-surface-variant)" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={onCalendarPress}>
          <ExhibitsIcon size={24} color="var(--color-on-surface-variant)" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: 'var(--color-appbar-bg)',
    borderBottomWidth: 1,
    borderBottomColor: 'var(--color-appbar-border)',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 18,
    color: 'var(--color-on-surface)',
    letterSpacing: 1,
  },
  iconButton: {
    padding: 8,
  },
  menuIcon: {
    color: 'var(--color-on-surface-variant)',
    fontSize: 24,
    fontWeight: 'bold',
  }
});
