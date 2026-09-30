import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { EventItem } from '../../services/wikipedia';
import { typography } from '../../constants/typography';
import { SelectableAIText } from '../AIconn/SelectableAIText';
import { useTheme } from '../../context/ThemeContext';

interface CompactCardProps {
  item: EventItem;
  onReadMore?: (item: EventItem) => void;
  buttonText?: string;
}

export const CompactCard = React.memo(function CompactCard({
  item,
  onReadMore,
  buttonText = 'Action',
}: CompactCardProps) {
  const { colors } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const description = item.extract || item.text;

  return (
    <Animated.View
      className="bg-surface-container rounded-xl border border-[rgba(255,255,255,0.06)] mb-3 overflow-hidden"
      entering={FadeIn.duration(350)}
      style={{ elevation: 2 }}
    >
      {/* Body row */}
      <View className="flex-row items-start p-3 gap-3">
        {/* Year badge */}
        <View className="bg-primary-container px-2 py-1 rounded-md items-center justify-center min-w-[44px] mt-0.5">
          <Text
            className="text-[10px] text-on-primary-container tracking-widest"
            style={typography.semiBold}
          >
            {item.year || '—'}
          </Text>
        </View>

        {/* Text block */}
        <View className="flex-1">
          <Text
            className="text-[15px] text-on-surface leading-5 mb-1"
            style={typography.serif}
            numberOfLines={isExpanded ? undefined : 2}
          >
            {item.title || item.text.split(',')[0]}
          </Text>
          <SelectableAIText
            content={description}
            className="text-[13px] text-on-surface-variant leading-[19px]"
            style={typography.regular}
            numberOfLines={isExpanded ? undefined : 2}
          >
            {description}
          </SelectableAIText>
          {description.length > 80 && (
            <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
              <Text
                className="text-[12px] text-primary mt-1"
                style={typography.medium}
              >
                {isExpanded ? 'Show Less' : '...Read More'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Footer action */}
      <View className="border-t border-[rgba(255,255,255,0.06)] px-3 py-2 flex-row justify-end">
        <TouchableOpacity
          className="flex-row items-center gap-1 px-3 py-1.5 rounded-full bg-primary-container border border-[rgba(255,255,255,0.08)]"
          onPress={() => onReadMore && onReadMore(item)}
        >
          <Text
            className="text-xs text-on-primary-container"
            style={typography.semiBold}
          >
            {buttonText}
          </Text>
          <MaterialIcons name="arrow-forward" size={13} color={colors.onPrimaryContainer} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
});
