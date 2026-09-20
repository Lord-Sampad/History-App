import { ScrollView, Text, TouchableOpacity } from 'react-native';
import { typography } from '../../constants/typography';

interface ActionChipRowProps {
  chips: string[];
  onChipPress: (chip: string) => void;
}

export const ActionChipRow = ({ chips, onChipPress }: ActionChipRowProps) => {
  if (chips.length === 0) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
      {chips.map((chip, idx) => (
        <TouchableOpacity
          key={idx}
          onPress={() => onChipPress(chip)}
          className="mr-2 rounded-full border border-primary/40 bg-surface-container-high px-3.5 py-1.5 flex-row items-center justify-center shadow-sm"
        >
          <Text className="text-primary text-[11px] tracking-wide" style={typography.semiBold}>
            {chip}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};
