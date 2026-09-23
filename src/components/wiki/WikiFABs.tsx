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
          className="w-11 h-11 rounded-full bg-emerald-500/20 justify-center items-center shadow-[0px_4px_12px_rgba(16,185,129,0.35)] elevation-5 border border-emerald-500/40"
          onPress={onOpenToc}
          activeOpacity={0.8}
        >
          <MaterialIcons name="menu-book" size={22} color="#34d399" />
        </TouchableOpacity>
      </Animated.View>
    )}
    {showScrollTop && (
      <TouchableOpacity
        className="absolute right-5 bottom-[90px] w-12 h-12 rounded-full bg-amber-500 justify-center items-center shadow-[0px_4px_16px_rgba(245,158,11,0.4)] elevation-6 z-50 border border-amber-300/40"
        onPress={onScrollTop}
        activeOpacity={0.8}
      >
        <MaterialIcons name="arrow-upward" size={22} color="#151515" />
      </TouchableOpacity>
    )}
  </>
);
