import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { CustomHistoryEvent } from '../../types/customEvent';
import { typography } from '../../constants/typography';
import { ImageViewer } from '../media/ImageViewer';
import { useTheme } from '../../context/ThemeContext';

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

interface CustomEventCardProps {
  event: CustomHistoryEvent;
  onDelete: (id: string) => void;
}

export const CustomEventCard = React.memo(function CustomEventCard({
  event,
  onDelete,
}: CustomEventCardProps) {
  const { colors } = useTheme();
  const [isViewingImage, setIsViewingImage] = useState(false);

  const handleDelete = () => {
    const confirmMsg = `Are you sure you want to delete "${event.title}" from your custom timeline?`;
    if (Platform.OS === 'web') {
      if (window.confirm(confirmMsg)) {
        onDelete(event.id);
      }
    } else {
      Alert.alert('Delete Custom Event', confirmMsg, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(event.id) },
      ]);
    }
  };

  const monthLabel = MONTH_SHORT[event.month - 1] || `${event.month}`;

  return (
    <View className="rounded-2xl border border-primary/40 bg-surface-container overflow-hidden shadow-lg mb-4">
      {/* Visual Cover Image Area */}
      {event.coverImageUri ? (
        <View className="relative h-44 w-full bg-surface-container-high overflow-hidden">
          <TouchableOpacity
            onPress={() => setIsViewingImage(true)}
            activeOpacity={0.9}
            className="w-full h-full"
          >
            <Image
              source={{ uri: event.coverImageUri }}
              style={{ width: '100%', height: '100%' }}
              className="w-full h-full"
              contentFit="cover"
              transition={200}
            />
            <LinearGradient
              colors={['rgba(0,0,0,0.5)', 'transparent', 'rgba(0,0,0,0.7)']}
              locations={[0, 0.4, 1]}
              className="absolute inset-0"
            />
            <View className="absolute top-3 right-3 p-1.5 rounded-full bg-black/70 border border-white/20">
              <MaterialIcons name="zoom-in" size={16} color="#fbf0d9" />
            </View>
          </TouchableOpacity>

          {/* Badges on Cover Image */}
          <View className="absolute top-3 left-3 flex-row items-center gap-1.5">
            <View className="px-2.5 py-1 rounded-full bg-primary flex-row items-center gap-1 shadow-md">
              <MaterialIcons name="star" size={12} color={colors.onPrimary} />
              <Text className="text-[10px] font-bold text-on-primary uppercase tracking-wider">
                Custom Anniversary
              </Text>
            </View>

            <View className="px-2 py-0.5 rounded-full bg-black/75 border border-white/20">
              <Text className="text-[10px] font-bold text-primary">
                {monthLabel} {event.day}
              </Text>
            </View>
          </View>

          {/* Year in bottom left of image */}
          <View className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/80 border border-primary/50">
            <Text className="text-sm font-extrabold text-primary" style={typography.serif}>
              {event.year}
            </Text>
          </View>
        </View>
      ) : (
        <View className="p-3.5 pb-0 flex-row items-center justify-between border-b border-outline/20">
          <View className="flex-row items-center gap-1.5">
            <View className="px-2.5 py-1 rounded-full bg-primary/20 border border-primary/40 flex-row items-center gap-1">
              <MaterialIcons name="star" size={12} color={colors.primary} />
              <Text className="text-[10px] font-bold text-primary uppercase tracking-wider">
                Custom Anniversary
              </Text>
            </View>
            <View className="px-2 py-0.5 rounded-full bg-surface-container-high border border-outline/30">
              <Text className="text-[10px] font-bold text-on-surface-variant">
                {monthLabel} {event.day}
              </Text>
            </View>
          </View>

          <Text className="text-base font-extrabold text-primary" style={typography.serif}>
            {event.year}
          </Text>
        </View>
      )}

      {/* Content Body */}
      <View className="p-4 space-y-2">
        <Text
          className="text-lg font-bold text-on-surface leading-tight"
          style={typography.serif}
        >
          {event.title}
        </Text>

        <Text className="text-xs text-on-surface-variant leading-relaxed">
          {event.description}
        </Text>

        {/* Footer info: Notification scheduled pill and Delete action */}
        <View className="flex-row items-center justify-between pt-2 mt-1 border-t border-outline/30">
          <View className="flex-row items-center gap-1">
            <MaterialIcons name="notifications-active" size={14} color={colors.primary} />
            <Text className="text-[10px] text-primary font-semibold">
              Notification Scheduled ({monthLabel} {event.day})
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleDelete}
            activeOpacity={0.7}
            className="flex-row items-center gap-1 py-1 px-2 rounded-lg bg-surface-container-high border border-outline/30 active:opacity-60"
          >
            <MaterialIcons name="delete-outline" size={14} color={colors.primary} />
            <Text className="text-[11px] font-semibold text-primary">Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Full Image Viewer */}
      {event.coverImageUri && (
        <ImageViewer
          url={isViewingImage ? event.coverImageUri : null}
          title={event.title}
          showDownload={true}
          onClose={() => setIsViewingImage(false)}
        />
      )}
    </View>
  );
});
