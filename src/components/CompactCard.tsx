import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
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
      style={styles.card}
      entering={FadeInUp.duration(400)}
      layout={LinearTransition.duration(200)}
    >
      <View style={styles.content}>
        <Text style={styles.yearText}>YEAR {item.year}</Text>
        <Text style={styles.title} numberOfLines={isExpanded ? undefined : 1}>
          {item.title || item.text.split(',')[0]}
        </Text>
        <Text style={styles.description} numberOfLines={isExpanded ? undefined : 1}>
          {description}
        </Text>
        {description.length > 50 && (
          <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
            <Text style={styles.readMoreInlineText}>
              {isExpanded ? 'Show Less' : '...Read More'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      <TouchableOpacity style={styles.moreButton} onPress={() => onReadMore && onReadMore(item)}>
        <Text style={styles.moreButtonText}>Action</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'var(--color-surface-container-low)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'var(--color-surface-container-low-border)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  content: {
    flex: 1,
    paddingRight: 12,
  },
  yearText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 10,
    color: 'var(--color-primary)',
    letterSpacing: 1,
    marginBottom: 2,
  },
  title: {
    fontFamily: 'PlayfairDisplay_500Medium',
    fontSize: 16,
    color: 'var(--color-on-surface)',
    marginBottom: 2,
  },
  description: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    color: 'var(--color-on-surface-variant)',
  },
  readMoreInlineText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13,
    color: 'var(--color-primary)',
    marginTop: 4,
  },
  moreButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: 'var(--color-surface-container)',
    borderWidth: 1,
    borderColor: 'var(--color-button-border)',
  },
  moreButtonText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12,
    color: 'var(--color-primary)',
  }
});
