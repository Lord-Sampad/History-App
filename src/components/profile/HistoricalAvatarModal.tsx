import React from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { typography } from '../../constants/typography';
import { HISTORICAL_AVATARS, HistoricalAvatar } from '../../constants/historicalAvatars';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

interface HistoricalAvatarModalProps {
  visible: boolean;
  onClose: () => void;
}

export function HistoricalAvatarModal({ visible, onClose }: HistoricalAvatarModalProps) {
  const { user, profile, historicalAvatar, setHistoricalAvatar, updateProfileData, favoriteEmpire } = useAuthStore();
  const { colors } = useTheme();

  const googleAvatarUrl = user?.user_metadata?.avatar_url;
  const isGoogleActive = profile?.avatar_url && profile.avatar_url === googleAvatarUrl;

  const handleSelectAvatar = async (avatar: HistoricalAvatar) => {
    await setHistoricalAvatar(avatar.id);
    await updateProfileData({
      historical_avatar_id: avatar.id,
      avatar_url: `historical:${avatar.id}`,
    });
    onClose();
  };

  const handleUseGooglePhoto = async () => {
    if (googleAvatarUrl) {
      await updateProfileData({ avatar_url: googleAvatarUrl });
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/85 justify-end">
        <View className="bg-surface-container-low rounded-t-3xl border-t border-outline max-h-[85%] pb-8 pt-4 px-5">
          {/* Handlebar */}
          <View className="w-12 h-1 bg-outline rounded-full self-center mb-4" />

          {/* Header */}
          <View className="flex-row items-center justify-between mb-2">
            <View>
              <Text className="text-xl text-on-surface" style={typography.serif}>
                Select Historical Archetype
              </Text>
              <Text className="text-xs text-on-surface-variant">
                Embody a legendary figure across the historical continuum
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-container items-center justify-center border border-outline"
            >
              <MaterialIcons name="close" size={18} color={colors.onSurface} />
            </TouchableOpacity>
          </View>

          {/* Google Photo Option if available */}
          {googleAvatarUrl && (
            <TouchableOpacity
              onPress={handleUseGooglePhoto}
              activeOpacity={0.8}
              className={`flex-row items-center justify-between p-3.5 rounded-xl border my-3 ${
                isGoogleActive
                  ? 'border-primary bg-primary/15'
                  : 'border-outline bg-surface-container'
              }`}
            >
              <View className="flex-row items-center gap-3">
                <Image
                  source={{ uri: googleAvatarUrl }}
                  className="w-10 h-10 rounded-full border border-outline"
                />
                <View>
                  <Text className="text-xs text-on-surface font-semibold">
                    Google Account Photo
                  </Text>
                  <Text className="text-[10px] text-on-surface-variant">
                    Use your official linked Google identity
                  </Text>
                </View>
              </View>
              {isGoogleActive && (
                <MaterialIcons name="check-circle" size={20} color={favoriteEmpire.primaryColor} />
              )}
            </TouchableOpacity>
          )}

          {/* Archetypes Grid */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 8, gap: 10 }}
          >
            <View className="flex-row flex-wrap justify-between gap-y-3">
              {HISTORICAL_AVATARS.map((avatar) => {
                const isSelected = !isGoogleActive && historicalAvatar.id === avatar.id;

                return (
                  <TouchableOpacity
                    key={avatar.id}
                    onPress={() => handleSelectAvatar(avatar)}
                    activeOpacity={0.85}
                    className={`w-[48%] rounded-2xl p-3.5 border relative overflow-hidden ${
                      isSelected
                        ? 'border-2 shadow-lg bg-surface-container-high'
                        : 'border-outline bg-surface-container'
                    }`}
                    style={{
                      borderColor: isSelected ? favoriteEmpire.primaryColor : colors.outline,
                    }}
                  >
                    {/* Background Subtle Gradient */}
                    <LinearGradient
                      colors={avatar.bgGradient}
                      className="absolute inset-0 opacity-25 pointer-events-none"
                    />

                    {/* Icon Container */}
                    <View className="items-center justify-center my-1">
                      <View
                        className="w-14 h-14 rounded-full items-center justify-center border"
                        style={{
                          borderColor: avatar.color,
                          backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        }}
                      >
                        <MaterialIcons
                          name={avatar.icon}
                          size={28}
                          color={avatar.color}
                        />
                      </View>
                    </View>

                    {/* Details */}
                    <View className="items-center text-center mt-2">
                      <Text
                        className="text-xs text-on-surface font-semibold text-center"
                        numberOfLines={1}
                      >
                        {avatar.name}
                      </Text>
                      <Text
                        className="text-[10px] text-primary text-center mt-0.5"
                        style={typography.medium}
                      >
                        {avatar.archetype}
                      </Text>
                      <Text
                        className="text-[9px] text-on-surface-variant text-center mt-0.5"
                        numberOfLines={1}
                      >
                        {avatar.era}
                      </Text>
                      <Text
                        className="text-[10px] text-on-surface-variant italic text-center mt-1.5"
                        numberOfLines={2}
                      >
                        "{avatar.quote}"
                      </Text>
                    </View>

                    {/* Selected Badge */}
                    {isSelected && (
                      <View
                        className="absolute top-2 right-2 w-5 h-5 rounded-full items-center justify-center"
                        style={{ backgroundColor: favoriteEmpire.primaryColor }}
                      >
                        <MaterialIcons name="check" size={13} color={colors.onPrimary} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
