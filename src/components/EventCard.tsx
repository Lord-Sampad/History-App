import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { EventItem } from '../services/wikipedia';
import { ExhibitsIcon, MuseumIcon, PlayIcon } from './Icons';

interface EventCardProps {
  item: EventItem;
  categoryName?: string;
  onReadMore?: (item: EventItem) => void;
  onSearchVideo?: (item: EventItem) => void;
}

export function EventCard({ item, categoryName = 'Historical Event', onReadMore, onSearchVideo }: EventCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const description = item.extract || item.text;

  return (
    <Animated.View
      style={styles.card}
      entering={FadeInUp.duration(400)}
    >
      <View style={styles.badgeContainer}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{categoryName.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.imageContainer}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.placeholderImage}>
            <MuseumIcon size={48} color="var(--color-outline)" />
          </View>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(20,20,20, 0)', 'var(--color-surface-container-low)']}
          locations={[0, 0.4, 1]}
          style={styles.imageGradient}
        />
        <View style={styles.yearBadge}>
          <ExhibitsIcon size={16} color="var(--color-primary)" />
          <Text style={styles.yearBadgeText}>{item.year}</Text>
        </View>
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.title}>{item.title || 'Historical Event'}</Text>

        <Text style={styles.description} numberOfLines={isExpanded ? undefined : 3}>
          {description}
        </Text>
        {description.length > 100 && (
          <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
            <Text style={styles.readMoreInlineText}>
              {isExpanded ? 'Show Less' : '...Read More'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.primaryButton} onPress={() => onSearchVideo && onSearchVideo(item)}>
          <PlayIcon size={20} color="var(--color-on-primary-container)" />
          <Text style={styles.primaryButtonText}>Search Video</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={() => onReadMore && onReadMore(item)}>
          <Text style={styles.secondaryButtonText}>Read More</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'var(--color-surface-container-low)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.8)',
    elevation: 8,
    marginBottom: 40,
  },
  badgeContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'var(--color-badge-container-bg)',
    flexDirection: 'row',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: 'var(--color-surface-container-high)',
    borderWidth: 1,
    borderColor: 'var(--color-badge-border)',
  },
  badgeText: {
    color: 'var(--color-primary)',
    fontSize: 10,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    letterSpacing: 2,
  },
  imageContainer: {
    aspectRatio: 4 / 3,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: 'var(--color-surface-container)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '80%',
  },
  yearBadge: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'var(--color-surface-container-high)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'var(--color-surface-container-low-border)',
    gap: 8,
    boxShadow: '0px 4px 12px rgba(0,0,0,0.6)',
  },
  yearBadgeText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 16,
    color: 'var(--color-primary)',
    letterSpacing: 1,
  },
  contentContainer: {
    padding: 16,
    paddingTop: 8,
  },
  title: {
    fontSize: 28,
    fontFamily: 'PlayfairDisplay_600SemiBold',
    color: 'var(--color-primary)',
    lineHeight: 34,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: 'var(--color-on-surface)',
    lineHeight: 24,
  },
  readMoreInlineText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: 'var(--color-primary)',
    marginTop: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 16,
    paddingTop: 0,
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'var(--color-primary)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 6,
  },
  primaryButtonText: {
    color: 'var(--color-on-primary)',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
  },
  secondaryButton: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'var(--color-outline)',
  },
  secondaryButtonText: {
    color: 'var(--color-on-surface)',
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
  }
});
