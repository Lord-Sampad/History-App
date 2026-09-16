import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeIn, FadeInUp, LinearTransition } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { EventItem } from '../services/wikipedia';

interface CompactCardProps {
  item: EventItem;
  onReadMore?: (item: EventItem) => void;
  buttonText?: string;
}

export function CompactCard({ item, onReadMore, buttonText = "Action" }: CompactCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const description = item.extract || item.text;

  return (
    <Animated.View 
      className="bg-surface-container-low rounded-md border border-surface-container-low-border p-3 flex-row items-center justify-between mb-3"
      entering={FadeIn.duration(400)}
    >
      <View className="flex-1 pr-3">
        {!!item.year && (
          <Text 
            className="text-[10px] text-primary tracking-widest mb-0.5"
            style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
          >
            YEAR {item.year}
          </Text>
        )}
        <Text 
          className="text-xl text-on-surface mb-0.5"
          style={{ fontFamily: 'PlayfairDisplay_600SemiBold' }}
          numberOfLines={isExpanded ? undefined : 1}
        >
          {item.title || item.text.split(',')[0]}
        </Text>
        <Text 
          className="text-[13px] text-on-surface-variant"
          style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
          numberOfLines={isExpanded ? undefined : 2}
        >
          {description}
        </Text>
        {description.length > 80 && (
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
        className="px-3 py-2 rounded-full bg-surface-container-high flex-row items-center justify-center border border-surface-container-highest"
        onPress={() => onReadMore && onReadMore(item)}
      >
        <Text 
          className="text-xs text-primary mr-1"
          style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
        >
          {buttonText}
        </Text>
        <MaterialIcons name="arrow-forward" size={14} color="var(--color-primary)" />
      </TouchableOpacity>
    </Animated.View>
  );
}
