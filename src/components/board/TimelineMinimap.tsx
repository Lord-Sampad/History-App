import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

export interface TimelineNodeItem {
  id: string;
  year: string;
  label: string;
}

interface TimelineMinimapProps {
  nodes?: TimelineNodeItem[];
  activeId?: string;
  onNodePress?: (node: TimelineNodeItem, index: number) => void;
}

const DEFAULT_NODES: TimelineNodeItem[] = [
  { id: 'section-rubicon', year: '49 BCE', label: 'Rubicon Epigraph' },
  { id: 'section-dictator', year: '45 BCE', label: 'Dictator Perpetuo' },
  { id: 'section-conspiracy', year: '44 BCE', label: 'The Conspiracy' },
  { id: 'section-senate', year: 'March 15', label: 'Senate Floor Climax' },
  { id: 'section-aftermath', year: 'Aftermath', label: 'The Republic Irony' },
];

export function TimelineMinimap({
  nodes = DEFAULT_NODES,
  activeId,
  onNodePress,
}: TimelineMinimapProps) {
  const { colors } = useTheme();
  const currentActive = activeId || nodes[2]?.id;

  return (
    <View
      className="absolute right-2 top-24 z-30 flex-col items-center py-3.5 px-2 rounded-full bg-surface-container-lowest/90 border border-outline/30 shadow-2xl"
      style={{
        elevation: 8,
        backdropFilter: Platform.OS === 'web' ? 'blur(12px)' : undefined,
      }}
    >
      <View className="items-center relative gap-3.5">
        {/* Connecting hairline track */}
        <View className="absolute top-2 bottom-2 w-[1px] bg-outline/40" />

        {nodes.map((node, index) => {
          const isActive = currentActive === node.id;

          return (
            <TouchableOpacity
              key={node.id}
              activeOpacity={0.7}
              onPress={() => onNodePress?.(node, index)}
              className="relative z-10 items-center justify-center py-1"
            >
              {/* Circle indicator */}
              <View
                className={`rounded-full transition-all ${
                  isActive
                    ? 'w-3.5 h-3.5 bg-primary-container border-2 border-primary shadow-sm'
                    : 'w-2.5 h-2.5 bg-surface-container-high border border-outline'
                }`}
                style={
                  isActive
                    ? {
                        shadowColor: colors.primary,
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: 0.6,
                        shadowRadius: 4,
                      }
                    : undefined
                }
              />

              {/* Tooltip / Label */}
              {isActive && (
                <View
                  className="absolute right-6 px-2 py-0.5 rounded bg-surface-container border border-outline/50 shadow-md whitespace-nowrap"
                  style={{ minWidth: 50 }}
                >
                  <Text
                    className={`text-[10px] font-semibold ${
                      isActive ? 'text-primary' : 'text-on-surface'
                    }`}
                    style={typography.medium}
                    numberOfLines={1}
                  >
                    {node.year}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
