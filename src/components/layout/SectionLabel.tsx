import { MaterialIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { resolveThemeColor } from '../../constants/themeColors';

interface SectionLabelProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  color?: string;
}

export const SectionLabel = ({ icon, label, color }: SectionLabelProps) => {
  const { colors } = useTheme();
  const resolvedColor = resolveThemeColor(color, colors, colors.primary);

  return (
    <View className="flex-row items-center gap-1.5">
      <MaterialIcons name={icon} size={15} color={resolvedColor} />
      <Text className="text-[11px] uppercase tracking-wider" style={[typography.semiBold, { color: resolvedColor }]}>
        {label}
      </Text>
    </View>
  );
};
