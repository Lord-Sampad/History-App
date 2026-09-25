import { MaterialIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { typography } from '../../constants/typography';

interface SectionLabelProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  color?: string;
}

export const SectionLabel = ({ icon, label, color = 'var(--color-primary)' }: SectionLabelProps) => (
  <View className="flex-row items-center gap-1.5">
    <MaterialIcons name={icon} size={15} color={color} />
    <Text className="text-[11px] uppercase tracking-wider" style={[typography.semiBold, { color }]}>
      {label}
    </Text>
  </View>
);
