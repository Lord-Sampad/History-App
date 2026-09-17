import { View, Text } from 'react-native';
import { typography } from '../constants/typography';
import { TopAppBar } from '../components/TopAppBar';

export default function Archive() {
  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar title="ARCHIVE" />
      <View className="flex-1 justify-center items-center px-4">
        <Text className="text-on-surface-variant text-center" style={typography.medium}>
          Archive will appear here.
        </Text>
      </View>
    </View>
  );
}
