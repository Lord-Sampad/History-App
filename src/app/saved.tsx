import { View, Text } from 'react-native';
import { typography } from '../constants/typography';
import { TopAppBar } from '../components/layout/TopAppBar';
import { SavedIcon } from '../components/ui/Icons';

export default function Saved() {
  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar 
        title="SAVED" 
        leftIcon={
          <View className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/35 items-center justify-center shadow-sm">
            <SavedIcon size={18} color="#3b82f6" secondaryColor="#60a5fa" />
          </View>
        }
      />
      <View className="flex-1 justify-center items-center px-6">
        <View className="w-16 h-16 rounded-2xl bg-blue-500/12 border border-blue-500/30 items-center justify-center mb-4 shadow-sm">
          <SavedIcon size={32} color="#3b82f6" secondaryColor="#60a5fa" />
        </View>
        <Text className="text-xl text-primary text-center mb-2 tracking-wide" style={typography.serif}>
          Relic Vault
        </Text>
        <Text className="text-xs text-on-surface-variant text-center leading-relaxed max-w-xs" style={typography.regular}>
          Saved chronicles, codices, and historical artifacts will appear here.
        </Text>
      </View>
    </View>
  );
}
