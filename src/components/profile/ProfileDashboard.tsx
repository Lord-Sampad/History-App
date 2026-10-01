import { useEffect, useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';
import { AchievementsBadgeRow } from './AchievementsBadgeRow';
import { AuthActionCard } from './AuthActionCard';
import { CustomizationSettingsSection } from './CustomizationSettingsSection';
import { EditProfileModal } from './EditProfileModal';
import { EmpireSelectorSection } from './EmpireSelectorSection';
import { HistoricalAvatarModal } from './HistoricalAvatarModal';
import { ProfileHeroCard } from './ProfileHeroCard';
import { SavePreferencesSection } from './SavePreferencesSection';

export function ProfileDashboard() {
  const { initAuth, refreshMetrics, favoriteEmpire } = useAuthStore();
  const { colors } = useTheme();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [editProfileModalVisible, setEditProfileModalVisible] = useState(false);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const onRefresh = async () => {
    setIsRefreshing(true);
    await refreshMetrics();
    setIsRefreshing(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-transparent"
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 120, // space for bottom navbar
        gap: 20,
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Profile Hero & Identity Card (With Custom Welcome Salutation) */}
      <ProfileHeroCard
        onEditAvatar={() => setAvatarModalVisible(true)}
        onEditProfile={() => setEditProfileModalVisible(true)}
      />

      {/* 2. Temporal Sync & Live Save/Revert Bar (Immediately accessible) */}
      <SavePreferencesSection />

      {/* 3. Allegiance, Font Color Accent Dropdown & Background Flag */}
      <EmpireSelectorSection
        onEditWelcomeText={() => setEditProfileModalVisible(true)}
      />

      {/* 4. Reading Customization, Theme Atmosphere & Font Style (Era Typeface) */}
      <CustomizationSettingsSection />

      {/* 5. Achievements & Personality Codices Row */}
      <AchievementsBadgeRow />

      {/* 6. Cloud Passport & Account Sync Status */}
      <AuthActionCard />

      {/* Modals */}
      <HistoricalAvatarModal
        visible={avatarModalVisible}
        onClose={() => setAvatarModalVisible(false)}
      />

      <EditProfileModal
        visible={editProfileModalVisible}
        onClose={() => setEditProfileModalVisible(false)}
      />
    </ScrollView>
  );
}
