import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeInUp, LinearTransition } from 'react-native-reanimated';
import { EventItem } from '../services/wikipedia';

interface CompactCardProps {
  item: EventItem;
  onReadMore?: (item: EventItem) => void;
}

export function CompactCard({ item, onReadMore }: CompactCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const description = item.extract || item.text;

  return (
    <Animated.View 
      className="bg-surface-container-low rounded-md border border-[var(--color-surface-container-low-border)] p-3 flex-row items-center justify-between mb-3"
      entering={FadeInUp.duration(400)}
      layout={LinearTransition.duration(200)}
    >
      <View className="flex-1 pr-3">
        <Text 
          className="text-[10px] text-primary tracking-widest mb-0.5"
          style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
        >
          YEAR {item.year}
        </Text>
        <Text 
          className="text-base text-on-surface mb-0.5"
          style={{ fontFamily: 'PlayfairDisplay_500Medium' }}
          numberOfLines={isExpanded ? undefined : 1}
        >
          {item.title || item.text.split(',')[0]}
        </Text>
        <Text 
          className="text-[13px] text-on-surface-variant"
          style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
          numberOfLines={isExpanded ? undefined : 1}
        >
          {description}
        </Text>
        {description.length > 50 && (
          <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
            <Text 
              className="text-[13px] text-primary mt-1"
              style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
            >
              {isExpanded ? 'Show Less' : '...Read More'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      <TouchableOpacity 
        className="px-3 py-1.5 rounded bg-surface-container border border-[var(--color-button-border)]"
        onPress={() => onReadMore && onReadMore(item)}
      >
        <Text 
          className="text-xs text-primary"
          style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
        >
          Action
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
