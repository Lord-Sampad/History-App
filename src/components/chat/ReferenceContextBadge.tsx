import { MaterialIcons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

interface ReferenceContextBadgeProps {
  text: string;
  onClear: () => void;
}

export const ReferenceContextBadge = ({ text, onClear }: ReferenceContextBadgeProps) => (
  <View className="flex-row items-center justify-between bg-surface-container rounded-xl p-2.5 mx-1 border border-sky-500/30 mb-1">
    <View className="flex-row items-center gap-2 flex-1 mr-2">
      <View className="w-6 h-6 rounded-lg bg-sky-500/15 border border-sky-500/35 items-center justify-center">
        <MaterialIcons name="menu-book" size={13} color="#38bdf8" />
      </View>
      <View className="flex-1">
        <Text className="text-[10px] text-sky-400 uppercase tracking-wider font-semibold">
          Referencing Archive
        </Text>
        <Text className="text-on-surface-variant text-xs" numberOfLines={2}>
          {text}
        </Text>
      </View>
    </View>
    <TouchableOpacity 
      onPress={onClear} 
      className="w-6 h-6 rounded-lg bg-rose-500/15 border border-rose-500/35 items-center justify-center"
      activeOpacity={0.7}
    >
      <MaterialIcons name="close" size={13} color="#fb7185" />
    </TouchableOpacity>
  </View>
);
