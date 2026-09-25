import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { typography } from '../../constants/typography';
import { ProfileHeroCard } from './ProfileHeroCard';
import { AchievementsBadgeRow } from './AchievementsBadgeRow';
import { HistoricalVaultSection } from './HistoricalVaultSection';
import { EmpireSelectorSection } from './EmpireSelectorSection';
import { CustomizationSettingsSection } from './CustomizationSettingsSection';
import { SavePreferencesSection } from './SavePreferencesSection';
import { AuthActionCard } from './AuthActionCard';
import { HistoricalAvatarModal } from './HistoricalAvatarModal';
import { EditProfileModal } from './EditProfileModal';
import { useAuthStore } from '../../store/useAuthStore';

export function ProfileDashboard() {
  const { initAuth, refreshMetrics, favoriteEmpire, backgroundFlag } = useAuthStore();
  const hasFlag = backgroundFlag && backgroundFlag !== 'none';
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
          tintColor={favoriteEmpire.primaryColor}
          colors={[favoriteEmpire.primaryColor]}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Profile Hero & Identity Card */}
      <ProfileHeroCard
        onEditAvatar={() => setAvatarModalVisible(true)}
        onEditProfile={() => setEditProfileModalVisible(true)}
      />

      {/* 2. Supabase Auth & Cloud Sync Card */}
      <AuthActionCard />

      {/* 3. Achievements & Personality Codices Row */}
      <AchievementsBadgeRow />

      {/* 4. My Historical Vault & Saved Manuscripts */}
      <HistoricalVaultSection />

      {/* 5. Allegiance & Empire Theme Selector */}
      <EmpireSelectorSection />

      {/* 6. Reading Customization & Codex Settings */}
      <CustomizationSettingsSection />

      {/* 7. Temporal Sync & Save/Revert Section */}
      <SavePreferencesSection />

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
