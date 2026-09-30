import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

interface BadgeItem {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  isUnlocked: boolean;
  levelText?: string;
  description: string;
  criteria: string;
}

const BADGES: BadgeItem[] = [
  {
    id: 'ides_investigator',
    title: 'Ides Invest.',
    subtitle: 'Level 3',
    icon: 'gavel',
    isUnlocked: true,
    levelText: 'Level 3',
    description: 'Examined 15+ conspiratorial and senate court documents surrounding the Ides of March.',
    criteria: 'Complete 3 deep dives into Roman late-republic political crises.',
  },
  {
    id: 'pharsalus_tactician',
    title: 'Pharsalus',
    subtitle: 'Tactician',
    icon: 'military-tech',
    isUnlocked: true,
    levelText: 'Tactician',
    description: 'Analyzed civil war strategies, battle formations, and the logistical genius of Caesar and Pompey.',
    criteria: 'Examine ancient warfare and military campaign timelines.',
  },
  {
    id: 'parchment_scholar',
    title: 'Parchment',
    subtitle: 'Scholar',
    icon: 'history-edu',
    isUnlocked: true,
    levelText: 'Scholar',
    description: 'Read and bookmarked over 25 comprehensive historical manuscripts across the Mediterranean archives.',
    criteria: 'Save 20+ historical articles to your personal vault.',
  },
  {
    id: 'hieroglyph_master',
    title: 'Hieroglyph',
    subtitle: 'Master',
    icon: 'visibility',
    isUnlocked: true,
    levelText: 'Master',
    description: 'Deciphered Ptolemaic and Old Kingdom commemorative stelae and temple cartouches.',
    criteria: 'Explore Dynastic Egypt and decipher ancient script artifacts.',
  },
  {
    id: 'senate_tribune',
    title: 'Senate Trib.',
    subtitle: 'Locked',
    icon: 'account-balance',
    isUnlocked: false,
    description: 'Attain election to the high consular assembly by mastering 50 classical legal texts.',
    criteria: 'Reach 50 Saved Articles and 20 Active Historical Chats.',
  },
  {
    id: 'cartographer',
    title: 'Cartographer',
    subtitle: 'Locked',
    icon: 'explore',
    isUnlocked: false,
    description: 'Trace historical territorial borders, naval voyages, and silk road trade networks across 3 continents.',
    criteria: 'Use the Interactive Historical Map and save 5 geographical expeditions.',
  },
];

export function AchievementsBadgeRow() {
  const { favoriteEmpire } = useAuthStore();
  const { colors } = useTheme();
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);

  return (
    <View className="space-y-3">
      {/* Header matching Stitch HTML: "Personality" */}
      <View className="flex-row justify-between items-baseline px-1">
        <View className="flex-row items-baseline gap-2">
          <Text className="text-xl text-on-surface font-semibold" style={typography.serif}>
            Personality
          </Text>
          <Text className="text-xs text-primary font-medium">
            ({BADGES.filter((b) => b.isUnlocked).length}/{BADGES.length})
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setSelectedBadge(BADGES[0])}
          activeOpacity={0.7}
          className="flex-row items-center gap-0.5"
        >
          <MaterialIcons name="chevron-right" size={20} color={favoriteEmpire.primaryColor} />
        </TouchableOpacity>
      </View>

      {/* Horizontal Scrollable Badges matching Stitch HTML */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 2, gap: 12, paddingVertical: 4 }}
      >
        {BADGES.map((badge) => {
          const isUnlocked = badge.isUnlocked;

          const glowStyle = isUnlocked
            ? Platform.select({
                web: {
                  boxShadow: `0 0 16px -2px ${favoriteEmpire.primaryColor}40`,
                } as any,
                default: {
                  shadowColor: favoriteEmpire.primaryColor,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.4,
                  shadowRadius: 8,
                  elevation: 5,
                },
              })
            : {};

          return (
            <TouchableOpacity
              key={badge.id}
              onPress={() => setSelectedBadge(badge)}
              activeOpacity={0.8}
              style={glowStyle}
              className={`w-28 rounded-xl p-3 items-center text-center border ${
                isUnlocked
                  ? 'bg-surface-container-low border-primary/50'
                  : 'bg-surface-container border-outline'
              }`}
            >
              {/* Badge Icon Ring */}
              <View
                className={`w-12 h-12 rounded-full items-center justify-center mb-2 relative ${
                  isUnlocked
                    ? 'bg-surface-container-high border-2 border-primary'
                    : 'bg-surface-container-low border border-outline'
                }`}
              >
                <MaterialIcons
                  name={badge.icon}
                  size={24}
                  color={isUnlocked ? favoriteEmpire.primaryColor : colors.onSurfaceVariant}
                />

                {!isUnlocked && (
                  <View className="absolute bottom-0 right-0 w-4 h-4 bg-surface-container-high rounded-full items-center justify-center border border-outline">
                    <MaterialIcons name="lock" size={10} color={colors.onSurfaceVariant} />
                  </View>
                )}
              </View>

              {/* Title */}
              <Text
                className={`text-[12px] leading-tight text-center font-medium ${
                  isUnlocked ? 'text-on-surface' : 'text-on-surface-variant'
                }`}
                style={typography.semiBold}
                numberOfLines={1}
              >
                {badge.title}
              </Text>

              {/* Subtitle / Level */}
              <Text
                className="text-[10px] mt-1 font-semibold"
                style={{
                  color: isUnlocked ? favoriteEmpire.primaryColor : colors.onSurfaceVariant,
                  ...typography.medium,
                }}
              >
                {badge.subtitle}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Badge Detail Lore Modal */}
      <Modal
        visible={!!selectedBadge}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedBadge(null)}
      >
        <View className="flex-1 bg-black/80 items-center justify-center p-5">
          <View className="w-full max-w-sm bg-surface-container-low rounded-2xl p-6 border border-outline items-center">
            {selectedBadge && (
              <>
                <View
                  className={`w-20 h-20 rounded-full items-center justify-center mb-4 border-2 ${
                    selectedBadge.isUnlocked ? 'border-primary bg-surface-container-high' : 'border-outline bg-surface-container'
                  }`}
                >
                  <MaterialIcons
                    name={selectedBadge.icon}
                    size={40}
                    color={selectedBadge.isUnlocked ? favoriteEmpire.primaryColor : colors.onSurfaceVariant}
                  />
                </View>

                <Text className="text-xl text-on-surface text-center mb-1" style={typography.serif}>
                  {selectedBadge.title}
                </Text>

                <View
                  className="px-3 py-0.5 rounded-full border mb-4"
                  style={{
                    borderColor: selectedBadge.isUnlocked ? favoriteEmpire.primaryColor : colors.outline,
                    backgroundColor: selectedBadge.isUnlocked ? `${favoriteEmpire.primaryColor}20` : 'transparent',
                  }}
                >
                  <Text
                    className="text-xs"
                    style={{
                      color: selectedBadge.isUnlocked ? favoriteEmpire.primaryColor : colors.onSurfaceVariant,
                      ...typography.semiBold,
                    }}
                  >
                    {selectedBadge.isUnlocked ? `Status: ${selectedBadge.levelText || 'Unlocked'}` : 'Status: Locked Codex'}
                  </Text>
                </View>

                <Text className="text-sm text-on-surface-variant text-center mb-4 leading-relaxed">
                  {selectedBadge.description}
                </Text>

                <View className="w-full bg-surface-container p-3.5 rounded-xl border border-outline mb-5">
                  <Text className="text-[11px] text-primary uppercase tracking-widest mb-1 font-semibold" style={typography.semiBold}>
                    Historical Criteria
                  </Text>
                  <Text className="text-xs text-on-surface leading-normal">
                    {selectedBadge.criteria}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => setSelectedBadge(null)}
                  className="w-full py-3 rounded-xl items-center"
                  style={{ backgroundColor: favoriteEmpire.primaryColor }}
                >
                  <Text className="text-on-primary text-sm font-semibold" style={typography.semiBold}>
                    Close Codex
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
