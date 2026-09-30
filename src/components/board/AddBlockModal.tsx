import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBoardStore, BlockType } from '../../store/useBoardStore';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface AddBlockModalProps {
  visible: boolean;
  onClose: () => void;
}

interface BlockOption {
  type: BlockType;
  label: string;
  description: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  initialContent?: Record<string, any>;
}

const BLOCK_OPTIONS: BlockOption[] = [
  {
    type: 'heading',
    label: 'Heading',
    description: 'Large section chapter title',
    icon: 'title',
    initialContent: { text: '' },
  },
  {
    type: 'sub-heading',
    label: 'Sub-heading',
    description: 'Secondary subtitle or era marker',
    icon: 'short-text',
    initialContent: { text: '' },
  },
  {
    type: 'paragraph',
    label: 'Paragraph',
    description: 'Rich narrative with AI Assistant',
    icon: 'notes',
    initialContent: { text: '' },
  },
  {
    type: 'card',
    label: 'Card Block',
    description: 'Text, media, or nested bullet points',
    icon: 'dashboard-customize',
    initialContent: { style: 'text-only', title: '', body: '', items: [''] },
  },
  {
    type: 'year-slot',
    label: 'Timeline Badge',
    description: 'Centered date pill (e.g. 1914 - 1918)',
    icon: 'hourglass-empty',
    initialContent: { fromYear: '', toYear: '' },
  },
  {
    type: 'image',
    label: 'Image & Caption',
    description: 'Exhibit artwork, photo or manuscript',
    icon: 'image',
    initialContent: { uri: '', caption: '' },
  },
  {
    type: 'wiki-link',
    label: 'Wiki Codex Link',
    description: 'Interactive link to app Wikipedia reader',
    icon: 'auto-stories',
    initialContent: { pageTitle: '', displayText: '' },
  },
  {
    type: 'divider',
    label: 'Divider',
    description: 'Horizontal break with historical crest',
    icon: 'horizontal-rule',
    initialContent: {},
  },
  {
    type: 'quote',
    label: 'Epigraph / Quote',
    description: 'Scholarly thesis quote with attribution',
    icon: 'format-quote',
    initialContent: { quote: '', author: '', folio: '' },
  },
  {
    type: 'stat-strip',
    label: 'Metric Stat Strip',
    description: 'Dual or triple bento stat callout',
    icon: 'analytics',
    initialContent: {
      stats: [
        { value: '~900', label: 'Senate Assembly', sub: 'Enlarged body' },
        { value: '60+', label: 'Conspirators', sub: 'Known as Liberatores' },
      ],
    },
  },
  {
    type: 'artifact-carousel',
    label: 'Artifact Carousel',
    description: 'Swipeable museum artifact evidence',
    icon: 'museum',
    initialContent: {
      title: 'Artifact Archive & Evidence',
      artifacts: [],
    },
  },
  {
    type: 'callout',
    label: 'Moment Callout',
    description: 'Timestamped dramatic moment accent bar',
    icon: 'announcement',
    initialContent: { time: '11:15 AM • THE SIGNAL', text: '' },
  },
  {
    type: 'dramatis-personae',
    label: 'Dramatis Personae',
    description: 'Key historical figure profiles and roles',
    icon: 'groups',
    initialContent: {
      title: 'Dramatis Personae • Key Figures',
      profiles: [],
    },
  },
];

export const AddBlockModal = React.memo(function AddBlockModal({
  visible,
  onClose,
}: AddBlockModalProps) {
  const { colors } = useTheme();
  const addBlock = useBoardStore((s) => s.addBlock);

  const handleSelectOption = (opt: BlockOption) => {
    addBlock(opt.type, opt.initialContent);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/60 justify-end">
        <View className="bg-surface-container rounded-t-3xl p-5 border-t border-outline max-h-[85%]">
          {/* Header */}
          <View className="flex-row items-center justify-between pb-3 border-b border-outline/30 mb-4">
            <View>
              <Text className="text-lg font-bold text-on-surface" style={typography.serif}>
                Add Content Block
              </Text>
              <Text className="text-xs text-on-surface-variant">
                Select an element to insert into your presentation
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-container-high items-center justify-center border border-outline/50"
            >
              <MaterialIcons name="close" size={18} color={colors.onSurface} />
            </TouchableOpacity>
          </View>

          {/* Scrollable Grid of Blocks with visible scroll bar */}
          <ScrollView
            showsVerticalScrollIndicator={true}
            persistentScrollbar={true}
            className="max-h-[60vh]"
            contentContainerStyle={{ paddingBottom: 28 }}
          >
            <View className="flex-row flex-wrap -mx-1.5">
              {BLOCK_OPTIONS.map((opt) => (
                <View key={opt.type} className="w-1/2 p-1.5">
                  <TouchableOpacity
                    onPress={() => handleSelectOption(opt)}
                    activeOpacity={0.7}
                    className="p-3 rounded-xl bg-surface-container-low border border-outline hover:border-primary/50 active:bg-surface-container-high space-y-1.5"
                  >
                    <View className="w-9 h-9 rounded-lg bg-primary/10 items-center justify-center border border-primary/20">
                      <MaterialIcons name={opt.icon} size={20} color={colors.primary} />
                    </View>
                    <Text className="text-xs font-semibold text-on-surface" style={typography.semiBold}>
                      {opt.label}
                    </Text>
                    <Text className="text-[10px] text-on-surface-variant leading-tight" numberOfLines={2}>
                      {opt.description}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});
