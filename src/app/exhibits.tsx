import { View, Text } from 'react-native';
import { typography } from '../constants/typography';
import { TopAppBar } from '../components/layout/TopAppBar';

export default function Exhibits() {
  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar title="EXHIBITS" />
      <View className="flex-1 justify-center items-center px-4">
        <Text className="text-on-surface-variant text-center" style={typography.medium}>
          Exhibits will appear here.
        </Text>
      </View>
    </View>
  );
}
