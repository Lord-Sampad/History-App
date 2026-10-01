import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';
import { reloadApp } from '../../utils/appReload';

export function SavePreferencesSection() {
  const {
    favoriteEmpire,
    eraPreference,
    savedPreferencesSnapshot,
    savePreferencesToSupabase,
    revertPreferences,
    hasUnsavedPreferences,
    isSavingPreferences,
    user,
  } = useAuthStore();
  const { colors } = useTheme();

  const [feedbackMessage, setFeedbackMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const hasChanges = hasUnsavedPreferences();
  const isGuest = !user || user.id === 'guest-traveler';

  const handleSave = async () => {
    setFeedbackMessage(null);
    const prevEra = savedPreferencesSnapshot?.eraPreference;
    const currentEra = eraPreference;
    const eraChanged = prevEra !== undefined && prevEra !== currentEra;

    const result = await savePreferencesToSupabase();
    if (result.success) {
      if (eraChanged) {
        setFeedbackMessage({
          text: 'Font style & script updated! Reloading app...',
          type: 'success',
        });
        setTimeout(() => {
          reloadApp();
        }, 500);
      } else {
        setFeedbackMessage({
          text: isGuest
            ? 'Preferences saved locally! Sign in with Google to sync across all devices.'
            : 'All customization preferences successfully synced!',
          type: 'success',
        });
        setTimeout(() => setFeedbackMessage(null), 5000);
      }
    } else {
      setFeedbackMessage({
        text: result.error || 'Failed to save preferences to cloud.',
        type: 'error',
      });
    }
  };

  const handleRevert = async () => {
    setFeedbackMessage(null);
    await revertPreferences();
    setFeedbackMessage({
      text: 'Reverted all customization options to last saved state.',
      type: 'info',
    });
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  return (
    <View className="bg-surface-container-low rounded-xl p-4 border border-outline space-y-3.5">
      {/* Header with Status Indicator */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <MaterialIcons name="cloud-sync" size={20} color={colors.primary} />
          <Text className="text-sm font-semibold text-on-surface" style={typography.semiBold}>
            Temporal Sync & Persistence
          </Text>
        </View>

        <View
          className="px-2.5 py-0.5 rounded-full border flex-row items-center gap-1.5"
          style={{
            borderColor: hasChanges ? colors.primary : colors.outline,
            backgroundColor: hasChanges ? `${colors.primary}18` : colors.surfaceContainer,
          }}
        >
          <View
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: hasChanges ? colors.primary : '#10b981',
            }}
          />
          <Text
            className="text-[10px] font-medium"
            style={{
              color: hasChanges ? colors.primary : colors.onSurfaceVariant,
            }}
          >
            {hasChanges ? 'Unsaved Changes' : 'Saved'}
          </Text>
        </View>
      </View>

      <Text className="text-xs text-on-surface-variant leading-relaxed">
        Save your active empire allegiance, background vignette, font style, and reading choices so they persist locally and sync across devices.
      </Text>

      {/* Action Buttons: Save & Revert */}
      <View className="flex-row gap-3 pt-1">
        {/* Revert Button */}
        <TouchableOpacity
          onPress={handleRevert}
          activeOpacity={0.7}
          disabled={isSavingPreferences || !hasChanges}
          className={`flex-1 py-3 px-3 rounded-xl border border-outline flex-row items-center justify-center gap-2 ${
            hasChanges ? 'bg-surface-container' : 'opacity-40 bg-surface-container-lowest'
          }`}
        >
          <MaterialIcons name="undo" size={18} color={colors.onSurfaceVariant} />
          <Text className="text-xs text-on-surface font-semibold" style={typography.medium}>
            Revert
          </Text>
        </TouchableOpacity>

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={isSavingPreferences}
          className="flex-1 py-3 px-3 rounded-xl flex-row items-center justify-center gap-2 shadow-sm"
          style={{
            backgroundColor: hasChanges ? colors.primary : `${colors.primary}18`,
            borderColor: hasChanges ? 'transparent' : `${colors.primary}50`,
            borderWidth: hasChanges ? 0 : 1,
          }}
        >
          {isSavingPreferences ? (
            <ActivityIndicator size="small" color={hasChanges ? colors.onPrimary : colors.primary} />
          ) : hasChanges ? (
            <MaterialIcons name="save" size={18} color={colors.onPrimary} />
          ) : (
            <MaterialIcons name="check-circle" size={18} color={colors.primary} />
          )}
          <Text
            className="text-xs font-bold"
            style={[
              typography.semiBold,
              { color: hasChanges ? colors.onPrimary : colors.primary },
            ]}
          >
            {isSavingPreferences ? 'Saving...' : hasChanges ? 'Save' : 'Saved'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <View
          className={`p-2.5 rounded-lg flex-row items-center gap-2 border ${feedbackMessage.type === 'success'
            ? 'bg-emerald-950/30 border-emerald-500/40'
            : feedbackMessage.type === 'error'
              ? 'bg-red-950/30 border-red-500/40'
              : 'bg-surface-container border-outline'
            }`}
        >
          <MaterialIcons
            name={
              feedbackMessage.type === 'success'
                ? 'check-circle'
                : feedbackMessage.type === 'error'
                  ? 'error'
                  : 'info'
            }
            size={16}
            color={
              feedbackMessage.type === 'success'
                ? '#10b981'
                : feedbackMessage.type === 'error'
                  ? '#ef4444'
                  : favoriteEmpire.primaryColor
            }
          />
          <Text
            className="text-[11px] flex-1 leading-normal"
            style={{
              color:
                feedbackMessage.type === 'success'
                  ? '#34d399'
                  : feedbackMessage.type === 'error'
                    ? '#f87171'
                    : colors.onSurface,
            }}
          >
            {feedbackMessage.text}
          </Text>
        </View>
      )}
    </View>
  );
}
