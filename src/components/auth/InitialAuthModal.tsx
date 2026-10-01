import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';
import { typography } from '../../constants/typography';

interface InitialAuthModalProps {
  visible: boolean;
}

/**
 * Non-cancellable onboarding authentication modal shown on first app launch.
 * Forces the user to either sign in with Google or proceed as a guest traveler.
 */
export const InitialAuthModal = React.memo(function InitialAuthModal({
  visible,
}: InitialAuthModalProps) {
  const { colors } = useTheme();
  const {
    isLoading,
    errorNotice,
    signInWithGoogle,
    signInAsGuest,
    clearError,
  } = useAuthStore();

  const handleGoogleSignIn = async () => {
    await signInWithGoogle();
  };

  const handleGuestSignIn = () => {
    signInAsGuest();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        // Non-cancellable: intercept Android hardware back press
      }}
    >
      <View
        className="flex-1 justify-center items-center px-4 bg-black/85"
        style={{
          backdropFilter: Platform.OS === 'web' ? 'blur(12px)' : undefined,
        } as any}
      >
        <View
          className="bg-surface-container rounded-3xl w-full max-w-sm p-6 border border-primary/35 shadow-2xl items-center"
          style={{
            backgroundColor: colors.surfaceContainer,
            elevation: 24,
          }}
        >
          {/* Emblem Crest */}
          <View className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/40 items-center justify-center mb-4">
            <MaterialIcons name="auto-stories" size={32} color={colors.primary} />
          </View>

          {/* Heading */}
          <Text
            className="text-[10px] uppercase tracking-[0.25em] font-bold text-primary mb-1 text-center"
            style={typography.semiBold}
          >
            The Nocturne Archives
          </Text>
          <Text
            className="text-2xl font-bold text-on-surface text-center mb-2"
            style={typography.serif}
          >
            Welcome, Historian
          </Text>
          <Text
            className="text-xs text-on-surface-variant text-center mb-5 leading-relaxed px-2"
            style={typography.regular}
          >
            Choose your identity to begin exploring world civilizations, historical timelines, and curated artifacts.
          </Text>

          {/* Features Highlights */}
          <View className="w-full bg-surface-container-high/60 rounded-2xl p-3 border border-outline/30 mb-5">
            <View className="flex-row items-center gap-2.5 mb-2">
              <MaterialIcons name="cloud-done" size={16} color={colors.primary} />
              <Text className="text-xs text-on-surface font-medium flex-1">
                Sync vaults, bookmarks & reading streak across devices
              </Text>
            </View>
            <View className="flex-row items-center gap-2.5">
              <MaterialIcons name="military-tech" size={16} color={colors.primary} />
              <Text className="text-xs text-on-surface font-medium flex-1">
                Earn historical ranks from Scribe to Grand Chronicler
              </Text>
            </View>
          </View>

          {/* Error Notice */}
          {errorNotice && (
            <View className="w-full bg-red-950/60 border border-red-500/40 rounded-xl p-3 mb-4 flex-row items-center justify-between">
              <Text className="text-xs text-red-200 flex-1 pr-2">
                {errorNotice}
              </Text>
              <TouchableOpacity onPress={clearError}>
                <MaterialIcons name="close" size={16} color={colors.error} />
              </TouchableOpacity>
            </View>
          )}

          {/* Action Buttons */}
          <View className="w-full space-y-3">
            {/* Primary Action: Sign In with Google */}
            <TouchableOpacity
              onPress={handleGoogleSignIn}
              disabled={isLoading}
              activeOpacity={0.85}
              className="w-full py-3.5 px-4 rounded-xl flex-row items-center justify-center gap-3 bg-primary shadow-lg active:scale-[0.98]"
              accessibilityLabel="Sign In with Google"
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={colors.onPrimary} />
              ) : (
                <>
                  <FontAwesome name="google" size={18} color={colors.onPrimary} />
                  <Text
                    className="text-xs sm:text-sm font-bold text-on-primary tracking-wide"
                    style={typography.semiBold}
                  >
                    Continue with Google
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View className="flex-row items-center my-1">
              <View className="flex-1 h-[1px] bg-outline/25" />
              <Text className="px-3 text-[10px] text-on-surface-variant uppercase tracking-widest font-semibold">
                or
              </Text>
              <View className="flex-1 h-[1px] bg-outline/25" />
            </View>

            {/* Secondary Action: Continue as Guest */}
            <TouchableOpacity
              onPress={handleGuestSignIn}
              disabled={isLoading}
              activeOpacity={0.8}
              className="w-full py-3 px-4 rounded-xl border border-outline/50 bg-surface-container-high flex-row items-center justify-center gap-2 active:opacity-70"
              accessibilityLabel="Continue as Guest Explorer"
            >
              <MaterialIcons name="person-outline" size={18} color={colors.onSurface} />
              <Text
                className="text-xs sm:text-sm font-semibold text-on-surface"
                style={typography.medium}
              >
                Continue as Guest Explorer
              </Text>
            </TouchableOpacity>
          </View>

          {/* Subtle Footnote */}
          <Text className="text-[10px] text-center text-on-surface-variant/70 mt-4 leading-normal">
            You can link your Google account at any time in Profile settings.
          </Text>
        </View>
      </View>
    </Modal>
  );
});
