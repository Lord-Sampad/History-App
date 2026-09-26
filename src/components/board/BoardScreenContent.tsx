import React, { useEffect, useState, useRef, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBoardStore } from '../../store/useBoardStore';
import { BoardHeader } from './BoardHeader';
import { CanvasCover } from './CanvasCover';
import { BlockRenderer } from './BlockRenderer';
import { AddBlockModal } from './AddBlockModal';
import { TimelineMinimap, TimelineNodeItem } from './TimelineMinimap';
import { ArticleBottomBar } from './ArticleBottomBar';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface BoardScreenContentProps {
  boardId?: string;
}

export function BoardScreenContent({ boardId }: BoardScreenContentProps) {
  const { colors } = useTheme();
  const currentBoard = useBoardStore((s) => s.currentBoard);
  const loadBoard = useBoardStore((s) => s.loadBoard);
  const lockPresentation = useBoardStore((s) => s.lockPresentation);
  const unlockPresentation = useBoardStore((s) => s.unlockPresentation);
  const saveCurrentBoard = useBoardStore((s) => s.saveCurrentBoard);

  const scrollRef = useRef<ScrollView>(null);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [activeTimelineNode, setActiveTimelineNode] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (boardId) {
      loadBoard(boardId);
    }
    setIsReady(true);
    return () => {
      saveCurrentBoard();
    };
  }, [boardId]);

  const timelineNodes = useMemo(() => {
    const nodes: TimelineNodeItem[] = [];
    currentBoard.blocks.forEach((b, idx) => {
      if (b.type === 'quote' && b.content.sectionId) {
        nodes.push({ id: b.content.sectionId, year: '49 BCE', label: 'Rubicon Epigraph' });
      } else if (b.type === 'heading' && b.content.act) {
        const parts = b.content.act.split('•');
        const year = parts[1]?.trim() || parts[0]?.trim() || `Act ${idx + 1}`;
        nodes.push({
          id: b.content.sectionId || b.id,
          year,
          label: b.content.text || 'Section',
        });
      }
    });
    return nodes.length > 0 ? nodes : undefined;
  }, [currentBoard.blocks]);

  const handleTimelineNodePress = (node: TimelineNodeItem, index: number) => {
    setActiveTimelineNode(node.id);
    scrollRef.current?.scrollTo({
      y: index * 380 + 340,
      animated: true,
    });
  };

  if (!isReady) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <ActivityIndicator size="large" color="var(--color-primary)" />
      </View>
    );
  }

  const isCompleted = currentBoard.isCompleted;

  return (
    <View
      className="flex-1 relative"
      style={{ backgroundColor: colors.background }}
    >
      {/* Top Header */}
      <BoardHeader onOpenAddModal={() => setIsAddModalVisible(true)} />

      {/* Floating Vertical Timeline Minimap (in Article Mode) */}
      {isCompleted && (
        <TimelineMinimap
          nodes={timelineNodes}
          activeId={activeTimelineNode}
          onNodePress={handleTimelineNodePress}
        />
      )}

      {/* Main Board Canvas */}
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingRight: isCompleted ? 20 : 16,
          paddingTop: isCompleted ? 0 : 16,
          paddingBottom: isCompleted ? 100 : 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Canvas Fixed Top Cover & Main Heading */}
        <CanvasCover isCompleted={isCompleted} />

        {/* Dynamic Blocks Stream */}
        {currentBoard.blocks.map((block) => (
          <BlockRenderer
            key={block.id}
            block={block}
            isCompleted={isCompleted}
          />
        ))}

        {/* Clean Empty State Prompt when no blocks exist yet in Edit Mode */}
        {currentBoard.blocks.length === 0 && !isCompleted && (
          <View className="py-10 items-center justify-center border border-dashed border-outline/50 rounded-2xl bg-surface-container-low p-6 my-4">
            <View className="w-12 h-12 rounded-full bg-surface-container items-center justify-center border border-outline mb-3">
              <MaterialIcons name="dashboard-customize" size={24} color="var(--color-primary)" />
            </View>
            <Text className="text-base font-semibold text-on-surface text-center" style={typography.serif}>
              Clean Presentation Board
            </Text>
            <Text className="text-xs text-on-surface-variant text-center max-w-xs mt-1 leading-relaxed">
              No blocks added yet. Tap below or the header button to insert headings, quotes, timelines, and media.
            </Text>
          </View>
        )}

        {/* Empty State in Article Mode if no blocks */}
        {currentBoard.blocks.length === 0 && isCompleted && (
          <View className="py-12 items-center justify-center">
            <Text className="text-sm text-on-surface-variant italic text-center" style={typography.serif}>
              This presentation currently has no content blocks.
            </Text>
          </View>
        )}

        {/* Edit Mode Bottom Action Buttons */}
        {!isCompleted && (
          <View className="mt-6 pt-4 border-t border-outline/40 space-y-3">
            <TouchableOpacity
              onPress={() => setIsAddModalVisible(true)}
              activeOpacity={0.8}
              className="w-full py-3.5 rounded-xl border border-dashed border-primary bg-primary/10 items-center justify-center flex-row gap-2"
            >
              <MaterialIcons name="add-circle-outline" size={20} color="var(--color-primary)" />
              <Text className="text-sm font-semibold text-primary">
                Add Content Block
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                lockPresentation();
                saveCurrentBoard();
              }}
              activeOpacity={0.8}
              className="w-full py-3.5 rounded-xl bg-primary items-center justify-center flex-row gap-2 shadow-lg"
            >
              <MaterialIcons name="lock-outline" size={18} color="var(--color-on-primary)" />
              <Text className="text-sm font-bold text-on-primary">
                Publish / Lock Presentation
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Article Mode Footer */}
        {isCompleted && (
          <View className="mt-12 pt-6 border-t border-outline/30 items-center space-y-3">
            <View className="w-8 h-[1px] bg-primary/40" />
            <Text className="text-xs text-on-surface-subtle italic" style={typography.serif}>
              — End of Historical Presentation —
            </Text>
            <TouchableOpacity
              onPress={unlockPresentation}
              className="mt-2 px-4 py-2 rounded-full bg-surface-container border border-outline flex-row items-center gap-1.5"
            >
              <MaterialIcons name="edit" size={14} color="var(--color-primary)" />
              <Text className="text-xs font-semibold text-primary">
                Edit Presentation
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Sticky Bottom Research Dock (in Article Mode) */}
      {isCompleted && <ArticleBottomBar />}



      {/* Add Block Modal */}
      <AddBlockModal
        visible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
      />
    </View>
  );
}
