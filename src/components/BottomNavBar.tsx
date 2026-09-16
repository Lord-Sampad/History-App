import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { ArchiveIcon, ExhibitsIcon, HistoryIcon, SavedIcon, WikiIcon } from './Icons';

type Tab = 'today' | 'archive' | 'exhibits' | 'wiki' | 'saved';

interface BottomNavBarProps {
  activeTab: Tab;
  onTabPress: (tab: Tab) => void;
}

export function BottomNavBar({ activeTab, onTabPress }: BottomNavBarProps) {
  const tabs: { id: Tab; label: string; IconComponent: React.ElementType }[] = [
    { id: 'today', label: 'Today', IconComponent: HistoryIcon },
    { id: 'archive', label: 'Archive', IconComponent: ArchiveIcon },
    { id: 'exhibits', label: 'Exhibits', IconComponent: ExhibitsIcon },
    { id: 'wiki', label: 'Wiki', IconComponent: WikiIcon },
    { id: 'saved', label: 'Saved', IconComponent: SavedIcon },
  ];

  return (
    <View className="flex-row bg-bottombar-bg border-t border-bottombar-border justify-around items-center absolute bottom-0 left-0 right-0 p-2">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const color = isActive ? 'var(--color-primary)' : 'var(--color-on-surface-variant)';
        const IconComponent = tab.IconComponent;

        return (
          <TouchableOpacity
            key={tab.id}
            className="items-center justify-center py-2 min-w-[64px]"
            onPress={() => onTabPress(tab.id)}
          >
            <IconComponent size={24} color={color} />
            <Text
              className={`text-[10px] mt-1 tracking-wider ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}
              style={{ fontFamily: isActive ? 'PlusJakartaSans_600SemiBold' : 'PlusJakartaSans_500Medium' }}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
