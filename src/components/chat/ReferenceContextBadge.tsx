import { MaterialIcons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface ReferenceContextBadgeProps {
  text: string;
  onClear: () => void;
}

export const ReferenceContextBadge = ({ text, onClear }: ReferenceContextBadgeProps) => {
  const { colors } = useTheme();

  return (
    <View className="flex-row items-center justify-between bg-surface-container rounded-lg p-2.5 mx-1 border border-outline mb-1">
      <View className="flex-1 mr-2">
        <Text className="text-[10px] text-primary uppercase mb-0.5 tracking-wider font-semibold">
          Referencing Archive
        </Text>
        <Text className="text-on-surface-variant text-xs" numberOfLines={2}>
          {text}
        </Text>
      </View>
      <TouchableOpacity onPress={onClear} className="p-1.5 rounded-full bg-surface-container-high border border-outline">
        <MaterialIcons name="close" size={14} color={colors.onSurfaceVariant} />
      </TouchableOpacity>
    </View>
  );
};
