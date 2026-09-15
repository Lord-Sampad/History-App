import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { HistoryIcon, ArchiveIcon, ExhibitsIcon, WikiIcon, SavedIcon } from './Icons';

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
    <View style={styles.navBar}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const color = isActive ? 'var(--color-primary)' : 'var(--color-on-surface-variant)';
        const IconComponent = tab.IconComponent;
        
        return (
          <TouchableOpacity 
            key={tab.id} 
            style={styles.tab} 
            onPress={() => onTabPress(tab.id)}
          >
            <IconComponent size={24} color={color} />
            <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    height: 80,
    backgroundColor: 'var(--color-bottombar-bg)',
    borderTopWidth: 1,
    borderTopColor: 'var(--color-bottombar-border)',
    paddingBottom: 20, // safe area padding
    justifyContent: 'space-around',
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    minWidth: 64,
  },
  tabLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 10,
    color: 'var(--color-on-surface-variant)',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  activeTabLabel: {
    color: 'var(--color-primary)',
    fontFamily: 'PlusJakartaSans_600SemiBold',
  }
});
