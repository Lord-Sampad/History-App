import { MaterialIcons } from '@expo/vector-icons';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { SelectableAIText } from '../AIconn/SelectableAIText';

interface ArticleViewerProps {
  visible: boolean;
  content: string;
  title?: string;
  onClose: () => void;
}

export const ArticleViewer = ({ visible, content, title = "Archival Record", onClose }: ArticleViewerProps) => {
  const { colors } = useTheme();

  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('### ')) {
        return (
          <Text key={index} style={typography.serif} className="text-primary text-xl mt-4 mb-2">
            {line.replace('### ', '')}{'\n'}
          </Text>
        );
      }
      return <Text key={index}>{line}{'\n'}</Text>;
    });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-surface-container-low">
        {/* Header */}
        <View className="h-16 flex-row items-center justify-between px-4 border-b border-outline bg-surface-container">
          <View className="flex-row items-center gap-2">
            <MaterialIcons name="auto-stories" size={24} color={colors.primary} />
            <Text className="text-lg text-primary tracking-wide" style={typography.serif}>
              {title}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} className="p-2 rounded-full bg-surface-container-high border border-outline">
            <MaterialIcons name="close" size={20} color={colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView className="flex-1 px-5 py-4" showsVerticalScrollIndicator={false}>
          <SelectableAIText
            content={content}
            className="text-on-surface text-base leading-relaxed text-justify opacity-90 pb-12"
            style={typography.regular}
          >
            {renderFormattedText(content)}
          </SelectableAIText>
        </ScrollView>
      </View>
    </Modal>
  );
};
