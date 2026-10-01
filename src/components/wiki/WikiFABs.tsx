import { MaterialIcons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface WikiFABsProps {
  showScrollTop: boolean;
  hasToc: boolean;
  onScrollTop: () => void;
  onOpenToc: () => void;
}

export const WikiFABs = ({ showScrollTop, hasToc, onScrollTop, onOpenToc }: WikiFABsProps) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <>
      {hasToc && (
        <Animated.View
          entering={FadeIn.delay(300)}
          className="absolute left-4 z-50"
          style={{ top: Math.max(insets.top + 16, 72) }}
        >
          <TouchableOpacity
            className="w-11 h-11 rounded-full bg-surface-container-high justify-center items-center shadow-[0px_4px_8px_rgba(0,0,0,0.5)] elevation-5 border border-outline"
            onPress={onOpenToc}
          >
            <MaterialIcons name="menu" size={24} color={colors.onSurface} />
          </TouchableOpacity>
        </Animated.View>
      )}
      {showScrollTop && (
        <TouchableOpacity
          className="absolute right-5 w-12 h-12 rounded-full bg-primary justify-center items-center shadow-[0px_4px_8px_rgba(0,0,0,0.4)] elevation-6 z-50"
          style={{ bottom: 84 + insets.bottom }}
          onPress={onScrollTop}
        >
          <MaterialIcons name="arrow-upward" size={24} color={colors.background} />
        </TouchableOpacity>
      )}
    </>
  );
};
