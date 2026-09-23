import { View, Text } from 'react-native';
import { typography } from '../constants/typography';
import { TopAppBar } from '../components/layout/TopAppBar';
import { ExhibitsIcon } from '../components/ui/Icons';

export default function Exhibits() {
  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar 
        title="EXHIBITS" 
        leftIcon={
          <View className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/35 items-center justify-center shadow-sm">
            <ExhibitsIcon size={18} color="#f43f5e" secondaryColor="#fb7185" />
          </View>
        }
      />
      <View className="flex-1 justify-center items-center px-6">
        <View className="w-16 h-16 rounded-2xl bg-rose-500/12 border border-rose-500/30 items-center justify-center mb-4 shadow-sm">
          <ExhibitsIcon size={32} color="#f43f5e" secondaryColor="#fb7185" />
        </View>
        <Text className="text-xl text-primary text-center mb-2 tracking-wide" style={typography.serif}>
          Grand Gallery
        </Text>
        <Text className="text-xs text-on-surface-variant text-center leading-relaxed max-w-xs" style={typography.regular}>
          Curated historical collections and museum exhibitions will appear here.
        </Text>
      </View>
    </View>
  );
}
