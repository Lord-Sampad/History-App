import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export function EditProfileModal({ visible, onClose }: EditProfileModalProps) {
  const { user, profile, updateProfileData, favoriteEmpire, customWelcomeText, setCustomWelcomeText } = useAuthStore();
  const { colors } = useTheme();
  
  const [displayName, setDisplayName] = useState('');
  const [welcomeText, setWelcomeText] = useState('');
  const [bio, setBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setDisplayName(profile?.display_name || user?.user_metadata?.full_name || 'Marcus Vance');
      setWelcomeText(customWelcomeText || '');
      setBio(profile?.bio || 'Time traveler exploring Antiquity, Classical civilizations, and forgotten archives.');
    }
  }, [visible, profile, user, customWelcomeText]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setCustomWelcomeText(welcomeText.trim() || null);
      await updateProfileData({
        display_name: displayName.trim(),
        bio: bio.trim(),
      });
      onClose();
    } catch (e) {
      console.error('Failed to save profile edits:', e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/80 items-center justify-center p-5">
        <View className="w-full max-w-sm bg-surface-container-low rounded-2xl p-6 border border-outline">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-2">
              <MaterialIcons name="edit" size={20} color={colors.primary} />
              <Text className="text-lg text-on-surface" style={typography.serif}>
                Edit Dossier & Salutation
              </Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={20} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          {/* Display Name Input */}
          <View className="mb-3.5">
            <Text className="text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold mb-1.5">
              Explorer Display Name
            </Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="e.g. Marcus Vance"
              placeholderTextColor={colors.onSurfaceSubtle}
              className="bg-surface-container border border-outline rounded-xl px-3.5 py-2.5 text-on-surface text-sm"
              style={typography.medium}
            />
          </View>

          {/* Custom Welcome Text / Salutation */}
          <View className="mb-3.5">
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Custom Welcome Salutation
              </Text>
              <Text className="text-[10px] text-primary">App Greeting</Text>
            </View>
            <TextInput
              value={welcomeText}
              onChangeText={setWelcomeText}
              placeholder={`e.g. Dominus, Mein Lord, Ave Caesar, Sovereign...`}
              placeholderTextColor={colors.onSurfaceSubtle}
              className="bg-surface-container border border-outline rounded-xl px-3.5 py-2.5 text-on-surface text-sm"
              style={typography.medium}
            />
            <Text className="text-[10px] text-on-surface-variant mt-1 leading-normal">
              Replaces the default imperial hook with your custom greeting upon launching the app and on your profile.
            </Text>
          </View>

          {/* Historical Bio / Favorite Quote */}
          <View className="mb-5">
            <Text className="text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold mb-1.5">
              Historical Bio or Inscribed Quote
            </Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Quote from an emperor, philosopher, or your personal archive motto..."
              placeholderTextColor={colors.onSurfaceSubtle}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              className="bg-surface-container border border-outline rounded-xl px-3.5 py-2.5 text-on-surface text-sm min-h-[72px]"
              style={typography.medium}
            />
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-2.5">
            <TouchableOpacity
              onPress={onClose}
              disabled={isSaving}
              className="flex-1 py-3 rounded-xl items-center bg-surface-container border border-outline"
            >
              <Text className="text-on-surface-variant text-sm" style={typography.medium}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSave}
              disabled={isSaving}
              className="flex-1 py-3 rounded-xl items-center flex-row justify-center gap-1.5 shadow-sm"
              style={{ backgroundColor: colors.primary }}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={colors.onPrimary} />
              ) : (
                <>
                  <MaterialIcons name="save" size={16} color={colors.onPrimary} />
                  <Text className="text-on-primary text-sm font-semibold" style={typography.semiBold}>
                    Save Dossier
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
