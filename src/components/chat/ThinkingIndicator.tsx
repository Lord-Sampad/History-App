import { MaterialIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

export const ThinkingIndicator = () => {
  const { colors } = useTheme();

  return (
    <View className="flex-row items-center gap-2 pl-1 mb-6">
      <View className="w-6 h-6 rounded-md bg-surface-container-high flex items-center justify-center border border-outline">
        <MaterialIcons name="auto-stories" size={15} color={colors.primary} />
      </View>
      <Text className="text-[11px] text-primary tracking-wider uppercase" style={typography.semiBold}>
        Consulting Archives...
      </Text>
    </View>
  );
};
