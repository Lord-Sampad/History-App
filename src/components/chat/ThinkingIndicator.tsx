import { MaterialIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { typography } from '../../constants/typography';

export const ThinkingIndicator = () => (
  <View className="flex-row items-center gap-2.5 pl-1 mb-6">
    <View className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center border border-amber-500/35 shadow-sm">
      <MaterialIcons name="auto-stories" size={15} color="#f59e0b" />
    </View>
    <Text className="text-[11px] text-amber-400 tracking-wider uppercase" style={typography.semiBold}>
      Consulting Archives...
    </Text>
  </View>
);
