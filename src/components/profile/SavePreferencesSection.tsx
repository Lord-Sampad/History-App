import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

export function SavePreferencesSection() {
  const {
    favoriteEmpire,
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
    const result = await savePreferencesToSupabase();
    if (result.success) {
      setFeedbackMessage({
        text: isGuest
          ? 'Preferences saved locally to passport! Sign in with Google to sync across all devices.'
          : 'All customization preferences successfully synced!',
        type: 'success',
      });
      setTimeout(() => setFeedbackMessage(null), 5000);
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
          <MaterialIcons name="cloud-sync" size={20} color={favoriteEmpire.primaryColor} />
          <Text className="text-sm font-semibold text-on-surface" style={typography.semiBold}>
            Temporal Sync & Persistence
          </Text>
        </View>

        <View
          className="px-2.5 py-0.5 rounded-full border flex-row items-center gap-1.5"
          style={{
            borderColor: hasChanges ? favoriteEmpire.primaryColor : colors.outline,
            backgroundColor: hasChanges ? 'rgba(252, 207, 124, 0.12)' : colors.surfaceContainer,
          }}
        >
          <View
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: hasChanges ? favoriteEmpire.primaryColor : '#10b981',
            }}
          />
          <Text
            className="text-[10px] font-medium"
            style={{
              color: hasChanges ? favoriteEmpire.primaryColor : colors.onSurfaceVariant,
            }}
          >
            {hasChanges ? 'Unsaved Changes' : 'Synced'}
          </Text>
        </View>
      </View>

      <Text className="text-xs text-on-surface-variant leading-relaxed">
        Save your active empire allegiance, background vignette, reading depth, and era choices to your cloud database so they synchronize across all your connected devices.
      </Text>

      {/* Action Buttons: Save & Revert */}
      <View className="flex-row gap-3 pt-1">
        {/* Revert Button */}
        <TouchableOpacity
          onPress={handleRevert}
          activeOpacity={0.7}
          disabled={isSavingPreferences}
          className="flex-1 py-3 px-3 rounded-xl border border-outline bg-surface-container flex-row items-center justify-center gap-2"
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
            backgroundColor: favoriteEmpire.primaryColor,
          }}
        >
          {isSavingPreferences ? (
            <ActivityIndicator size="small" color={colors.onPrimary} />
          ) : (
            <MaterialIcons name="cloud-done" size={18} color={colors.onPrimary} />
          )}
          <Text
            className="text-xs font-bold text-on-primary"
            style={typography.semiBold}
          >
            {isSavingPreferences ? 'Saving...' : 'Saved'}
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
