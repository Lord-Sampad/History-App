import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { ProfileDashboard } from '../../components/profile/ProfileDashboard';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { favoriteEmpire, backgroundFlag } = useAuthStore();
  const { colors } = useTheme();
  const hasFlag = backgroundFlag && backgroundFlag !== 'none';

  return (
    <View className="flex-1 bg-transparent">
      <TopAppBar
        title={
          <View className="flex-col">
            <Text
              className="text-sm tracking-wider uppercase text-primary"
              style={typography.serif}
            >
              Time Traveler Passport
            </Text>
            <Text className="text-[10px] tracking-widest text-on-surface-variant/70 uppercase -mt-0.5">
              Dossier #704-B • {favoriteEmpire.shortName}
            </Text>
          </View>
        }
        leftIcon={
          <TouchableOpacity
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/');
              }
            }}
            activeOpacity={0.7}
            className="p-1 -ml-1 rounded"
          >
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </TouchableOpacity>
        }
        rightAction={
          <View
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: favoriteEmpire.primaryColor }}
          />
        }
      />
      <ProfileDashboard />
    </View>
  );
}
