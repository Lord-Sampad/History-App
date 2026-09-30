import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { VaultMediaType } from '../../types/vault';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

export interface MediaImportDraft {
  id: string;
  uri: string;
  type: VaultMediaType;
  name: string;
  width?: number;
  height?: number;
}

interface MediaNamingCardProps {
  item: MediaImportDraft;
  index: number;
  total: number;
  onChangeName: (name: string) => void;
  onChangeType: (type: VaultMediaType) => void;
  onChangeId: (id: string) => void;
}

export const MediaNamingCard = React.memo(function MediaNamingCard({
  item,
  index,
  total,
  onChangeName,
  onChangeType,
  onChangeId,
}: MediaNamingCardProps) {
  const { colors } = useTheme();
  const isVideoOrReel = item.type === 'video' || item.type === 'reel';

  return (
    <View className="rounded-2xl border border-outline/40 bg-surface-container overflow-hidden shadow-lg mb-4">
      {/* Visual Preview Header */}
      <View className="relative h-44 w-full bg-surface-container-high overflow-hidden">
        <Image
          source={{ uri: item.uri }}
          className="w-full h-full"
          contentFit="cover"
          transition={150}
        />

        {/* Counter Badge */}
        {total > 1 && (
          <View className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 border border-white/20">
            <Text className="text-[11px] font-semibold text-primary">
              Item {index + 1} of {total}
            </Text>
          </View>
        )}

        {/* Current Media Type Pill */}
        <View className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/20 flex-row items-center gap-1">
          <MaterialIcons
            name={
              item.type === 'reel'
                ? 'video-library'
                : item.type === 'video'
                ? 'videocam'
                : 'photo'
            }
            size={13}
            color={colors.primary}
          />
          <Text className="text-[10px] font-semibold text-primary uppercase">
            {item.type}
          </Text>
        </View>
      </View>

      {/* Editing Form */}
      <View className="p-4 space-y-3.5">
        {/* Name / Title Field */}
        <View>
          <Text className="text-xs font-semibold text-on-surface mb-1" style={typography.medium}>
            Name / Title
          </Text>
          <TextInput
            value={item.name}
            onChangeText={onChangeName}
            placeholder={
              isVideoOrReel
                ? 'e.g. Roman Forum Walkthrough, Battle Analysis...'
                : 'e.g. Marble Bust of Caesar, Victory Coin...'
            }
            placeholderTextColor={colors.onSurfaceSubtle}
            className="w-full h-11 px-3 rounded-xl bg-surface-container-high border border-outline/40 text-xs text-on-surface outline-none"
            autoCapitalize="words"
          />
        </View>

        {/* Type Selection (When Video or Reel) */}
        {isVideoOrReel && (
          <View>
            <Text className="text-xs font-semibold text-on-surface mb-1.5" style={typography.medium}>
              Video Type
            </Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => onChangeType('video')}
                activeOpacity={0.8}
                className={`flex-1 py-2 px-3 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                  item.type === 'video'
                    ? 'bg-primary-container border-primary'
                    : 'bg-surface-container-high border-outline/30'
                }`}
              >
                <MaterialIcons
                  name="videocam"
                  size={15}
                  color={item.type === 'video' ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                />
                <Text
                  className={`text-xs font-semibold ${
                    item.type === 'video' ? 'text-on-primary-container' : 'text-on-surface-variant'
                  }`}
                >
                  Full Video
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => onChangeType('reel')}
                activeOpacity={0.8}
                className={`flex-1 py-2 px-3 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                  item.type === 'reel'
                    ? 'bg-primary-container border-primary'
                    : 'bg-surface-container-high border-outline/30'
                }`}
              >
                <MaterialIcons
                  name="video-library"
                  size={15}
                  color={item.type === 'reel' ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                />
                <Text
                  className={`text-xs font-semibold ${
                    item.type === 'reel' ? 'text-on-primary-container' : 'text-on-surface-variant'
                  }`}
                >
                  Short Reel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Relic ID Field */}
        <View>
          <Text className="text-[11px] text-on-surface-variant mb-1 font-medium">
            Relic ID (Archive Reference)
          </Text>
          <TextInput
            value={item.id}
            onChangeText={onChangeId}
            placeholder="RELIC-0001"
            placeholderTextColor={colors.onSurfaceSubtle}
            className="w-full h-9 px-3 rounded-lg bg-surface-container-high border border-outline/30 text-xs text-on-surface-variant uppercase outline-none font-mono"
            autoCapitalize="characters"
          />
        </View>
      </View>
    </View>
  );
});
