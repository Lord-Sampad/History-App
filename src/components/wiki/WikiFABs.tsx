import { MaterialIcons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

interface WikiFABsProps {
  showScrollTop: boolean;
  hasToc: boolean;
  onScrollTop: () => void;
  onOpenToc: () => void;
}

export const WikiFABs = ({ showScrollTop, hasToc, onScrollTop, onOpenToc }: WikiFABsProps) => (
  <>
    {hasToc && (
      <Animated.View entering={FadeIn.delay(300)} className="absolute top-20 left-4 z-50">
        <TouchableOpacity
          className="w-11 h-11 rounded-full bg-surface-container-high justify-center items-center shadow-[0px_4px_8px_rgba(0,0,0,0.5)] elevation-5 border border-outline"
          onPress={onOpenToc}
        >
          <MaterialIcons name="menu" size={24} color="var(--color-on-surface)" />
        </TouchableOpacity>
      </Animated.View>
    )}
    {showScrollTop && (
      <TouchableOpacity
        className="absolute right-5 bottom-[90px] w-12 h-12 rounded-full bg-primary justify-center items-center shadow-[0px_4px_8px_rgba(0,0,0,0.4)] elevation-6 z-50"
        onPress={onScrollTop}
      >
        <MaterialIcons name="arrow-upward" size={24} color="var(--color-background)" />
      </TouchableOpacity>
    )}
  </>
);
