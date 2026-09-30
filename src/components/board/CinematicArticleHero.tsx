import React, { useState } from 'react';
import { View, Text, Platform, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { ImageViewer } from '../media/ImageViewer';
import { useTheme } from '../../context/ThemeContext';

interface CinematicArticleHeroProps {
  title: string;
  coverImage?: string | null;
  curatorialBadge?: string;
  subtitle?: string;
  durationBadge?: string;
  impactBadge?: string;
}

export function CinematicArticleHero({
  title,
  coverImage,
  curatorialBadge = 'EXHIBIT RESEARCH • NOCTURNE #044',
  subtitle = 'March 15, 44 BCE • Curia of Pompey, Rome',
  durationBadge = 'Duration: 1 Day (Assassination)',
  impactBadge = 'Impact: Republic to Empire (500+ Yrs)',
}: CinematicArticleHeroProps) {
  const { colors } = useTheme();
  const [isViewingCover, setIsViewingCover] = useState(false);

  return (
    <View className="relative w-full mb-6 overflow-hidden">
      {/* Hero Visual Area */}
      <View className="relative h-[360px] sm:h-[420px] w-full bg-surface-container-lowest">
        {coverImage ? (
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => setIsViewingCover(true)}
            className="w-full h-full"
          >
            <Image
              source={{ uri: coverImage }}
              className="w-full h-full"
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={300}
            />
            <View className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-black/60 border border-white/20">
              <MaterialIcons name="zoom-in" size={18} color="#fbf0d9" />
            </View>
          </TouchableOpacity>
        ) : (
          <View className="w-full h-full bg-surface-container-high items-center justify-center">
            <MaterialIcons name="auto-stories" size={48} color={colors.outline} />
          </View>
        )}

        {/* Dual atmospheric vignette gradients */}
        <LinearGradient
          colors={['rgba(19,19,19,0.75)', 'transparent']}
          className="absolute top-0 left-0 right-0 h-28"
          pointerEvents="none"
        />
        <LinearGradient
          colors={['transparent', 'rgba(19,19,19,0.7)', 'rgba(19,19,19,1)']}
          locations={[0, 0.6, 1]}
          className="absolute bottom-0 left-0 right-0 h-44"
          pointerEvents="none"
        />

        {/* Top Curatorial Badge */}
        <View className="absolute top-4 left-4 z-10">
          <View className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest/80 border border-primary/30 shadow-md">
            <View className="w-2 h-2 rounded-full bg-primary" />
            <Text
              className="text-[11px] font-semibold text-primary uppercase tracking-widest"
              style={typography.medium}
            >
              {curatorialBadge}
            </Text>
          </View>
        </View>

        {/* Bottom Headline & Metadata Overlay */}
        <View className="absolute bottom-4 left-0 right-0 px-4 pr-12 z-10">
          {/* Date & Location */}
          <View className="flex-row items-center gap-1.5 mb-1.5">
            <MaterialIcons name="calendar-today" size={14} color={colors.primary} />
            <Text
              className="text-xs uppercase tracking-wider text-primary font-semibold"
              style={typography.medium}
            >
              {subtitle}
            </Text>
          </View>

          {/* Title */}
          <Text
            className="text-2xl sm:text-3xl text-on-surface font-extrabold tracking-tight leading-tight mb-3"
            style={typography.serif}
          >
            {title}
          </Text>

          {/* Metadata Pill Tags */}
          <View className="flex-row flex-wrap gap-2">
            {durationBadge ? (
              <View className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low/90 border border-primary/30 shadow-sm">
                <MaterialIcons name="schedule" size={13} color={colors.primary} />
                <Text
                  className="text-[11px] text-tertiary font-medium"
                  style={typography.medium}
                >
                  {durationBadge}
                </Text>
              </View>
            ) : null}

            {impactBadge ? (
              <View className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low/90 border border-primary/30 shadow-sm">
                <MaterialIcons name="public" size={13} color={colors.primary} />
                <Text
                  className="text-[11px] text-tertiary font-medium"
                  style={typography.medium}
                >
                  {impactBadge}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <ImageViewer
        url={isViewingCover ? (coverImage ?? null) : null}
        title={title}
        showDownload={true}
        onClose={() => setIsViewingCover(false)}
      />
    </View>
  );
}
