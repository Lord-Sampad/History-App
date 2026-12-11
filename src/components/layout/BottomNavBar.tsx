import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { ArchiveIcon, ExhibitsIcon, HistoryIcon, BoardIcon, WikiIcon } from '../ui/Icons';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Tab = 'index' | 'today' | 'archive' | 'wiki' | 'saved' | 'board' | 'exhibits';

interface BottomNavBarProps {
  activeTab: Tab;
  onTabPress: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; IconComponent: React.ElementType }[] = [
  { id: 'today',   label: 'Today',    IconComponent: HistoryIcon },
  { id: 'archive', label: 'Archive',  IconComponent: ArchiveIcon },
  { id: 'exhibits',label: 'Exhibits', IconComponent: ExhibitsIcon },
  { id: 'wiki',    label: 'Wiki',     IconComponent: WikiIcon },
  { id: 'board',   label: 'Board',    IconComponent: BoardIcon },
];

const NavTab = React.memo(function NavTab({
  tab,
  isActive,
  onPress,
}: {
  tab: typeof tabs[0];
  isActive: boolean;
  onPress: (id: Tab) => void;
}) {
  const { colors } = useTheme();
  const handlePress = useCallback(() => {
    onPress(tab.id);
  }, [onPress, tab.id]);

  const color = isActive ? colors.primary : colors.onSurfaceVariant;
  const { IconComponent } = tab;

  return (
    <TouchableOpacity
      className="items-center justify-center py-2 min-w-[64px] relative"
      onPress={handlePress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
    >
      <IconComponent size={24} color={color} />
      <Text
        className={`text-[10px] mt-1 tracking-wider ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}
        style={isActive ? typography.semiBold : typography.medium}
      >
        {tab.label}
      </Text>
      {/* Active indicator dot */}
      {isActive && (
        <View className="absolute top-0 left-1/2 w-1 h-1 rounded-full bg-primary"
          style={{ transform: [{ translateX: -2 }] }}
        />
      )}
    </TouchableOpacity>
  );
});

export const BottomNavBar = React.memo(function BottomNavBar({ activeTab, onTabPress }: BottomNavBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View 
      className="flex-row bg-bottombar-bg border-t border-bottombar-border justify-around items-center absolute bottom-0 left-0 right-0 pt-1"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
    >
      {tabs.map((tab) => {
        const isSelected =
          activeTab === tab.id ||
          (tab.id === 'exhibits' && activeTab === 'index') ||
          (tab.id === 'board' && activeTab === 'saved');

        return (
          <NavTab
            key={tab.id}
            tab={tab}
            isActive={isSelected}
            onPress={onTabPress}
          />
        );
      })}
    </View>
  );
});
