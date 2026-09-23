import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { ArchiveIcon, ExhibitsIcon, HistoryIcon, SavedIcon, WikiIcon } from '../ui/Icons';
import { typography } from '../../constants/typography';

type Tab = 'index' | 'archive' | 'exhibits' | 'wiki' | 'saved';

interface BottomNavBarProps {
  activeTab: Tab;
  onTabPress: (tab: Tab) => void;
}

const tabThemes: Record<Tab, {
  activePrimary: string;
  activeSecondary: string;
  inactivePrimary: string;
  inactiveSecondary: string;
  activePillBg: string;
  activeBorder: string;
  textColor: string;
}> = {
  index: {
    activePrimary: '#f59e0b', // Solar Amber Gold
    activeSecondary: '#fbbf24',
    inactivePrimary: '#b48a3c',
    inactiveSecondary: '#8a6828',
    activePillBg: 'rgba(245, 158, 11, 0.16)',
    activeBorder: 'rgba(245, 158, 11, 0.35)',
    textColor: '#f59e0b',
  },
  archive: {
    activePrimary: '#a855f7', // Royal Amethyst Purple
    activeSecondary: '#c084fc',
    inactivePrimary: '#8b5cf6',
    inactiveSecondary: '#6d28d9',
    activePillBg: 'rgba(168, 85, 247, 0.16)',
    activeBorder: 'rgba(168, 85, 247, 0.35)',
    textColor: '#c084fc',
  },
  exhibits: {
    activePrimary: '#f43f5e', // Coral Ruby Rose
    activeSecondary: '#fb7185',
    inactivePrimary: '#e11d48',
    inactiveSecondary: '#9f1239',
    activePillBg: 'rgba(244, 63, 94, 0.16)',
    activeBorder: 'rgba(244, 63, 94, 0.35)',
    textColor: '#fb7185',
  },
  wiki: {
    activePrimary: '#10b981', // Emerald Jade Mint
    activeSecondary: '#34d399',
    inactivePrimary: '#059669',
    inactiveSecondary: '#047857',
    activePillBg: 'rgba(16, 185, 129, 0.16)',
    activeBorder: 'rgba(16, 185, 129, 0.35)',
    textColor: '#34d399',
  },
  saved: {
    activePrimary: '#3b82f6', // Celestial Sapphire Azure
    activeSecondary: '#60a5fa',
    inactivePrimary: '#2563eb',
    inactiveSecondary: '#1d4ed8',
    activePillBg: 'rgba(59, 130, 246, 0.16)',
    activeBorder: 'rgba(59, 130, 246, 0.35)',
    textColor: '#60a5fa',
  },
};

const tabs: { id: Tab; label: string; IconComponent: React.ElementType }[] = [
  { id: 'index',    label: 'Today',    IconComponent: HistoryIcon },
  { id: 'archive',  label: 'Archive',  IconComponent: ArchiveIcon },
  { id: 'exhibits', label: 'Exhibits', IconComponent: ExhibitsIcon },
  { id: 'wiki',     label: 'Wiki',     IconComponent: WikiIcon },
  { id: 'saved',    label: 'Saved',    IconComponent: SavedIcon },
];

const NavTab = React.memo(function NavTab({
  tab,
  isActive,
  onPress,
}: {
  tab: typeof tabs[0];
  isActive: boolean;
  onPress: () => void;
}) {
  const theme = tabThemes[tab.id];
  const pColor = isActive ? theme.activePrimary : theme.inactivePrimary;
  const sColor = isActive ? theme.activeSecondary : theme.inactiveSecondary;
  const { IconComponent } = tab;

  return (
    <TouchableOpacity
      className="items-center justify-center py-1.5 min-w-[64px] relative"
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      activeOpacity={0.7}
    >
      <View
        className="items-center justify-center px-3.5 py-1 rounded-full"
        style={isActive ? {
          backgroundColor: theme.activePillBg,
          borderColor: theme.activeBorder,
          borderWidth: 1,
          shadowColor: theme.activePrimary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 6,
        } : {
          paddingVertical: 1,
          paddingHorizontal: 14,
        }}
      >
        <IconComponent size={22} color={pColor} secondaryColor={sColor} />
      </View>
      <Text
        className="text-[10px] mt-0.5 tracking-wider"
        style={[
          isActive ? typography.semiBold : typography.medium,
          { color: isActive ? theme.textColor : `${theme.activePrimary}75` },
        ]}
      >
        {tab.label}
      </Text>
      {/* Active indicator dot */}
      {isActive && (
        <View
          className="absolute top-0 left-1/2 w-1.5 h-1.5 rounded-full"
          style={{
            backgroundColor: theme.activePrimary,
            transform: [{ translateX: -3 }],
            shadowColor: theme.activePrimary,
            shadowRadius: 4,
            shadowOpacity: 0.8,
          }}
        />
      )}
    </TouchableOpacity>
  );
});

export function BottomNavBar({ activeTab, onTabPress }: BottomNavBarProps) {
  return (
    <View className="flex-row bg-bottombar-bg border-t border-bottombar-border justify-around items-center absolute bottom-0 left-0 right-0 pb-2 pt-1">
      {tabs.map((tab) => (
        <NavTab
          key={tab.id}
          tab={tab}
          isActive={activeTab === tab.id}
          onPress={() => onTabPress(tab.id)}
        />
      ))}
    </View>
  );
}
