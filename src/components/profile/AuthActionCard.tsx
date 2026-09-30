import { MaterialIcons } from '@expo/vector-icons';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

export function AuthActionCard() {
  const { user, session, isLoading, errorNotice, signInWithGoogle, signInAsGuest, signOut, favoriteEmpire, clearError } = useAuthStore();
  const { colors } = useTheme();

  const isAuthenticated = !!session || (user && user.id !== 'guest-traveler');
  const isGuest = user && user.id === 'guest-traveler';

  return (
    <View className="bg-surface-container-low rounded-xl p-4 border border-outline">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2">
          <MaterialIcons
            name={isAuthenticated ? 'verified-user' : 'cloud-sync'}
            size={18}
            color={colors.primary}
          />
          <Text className="text-sm text-on-surface font-semibold">
            {isAuthenticated ? 'Cloud Temporal Sync Active' : 'Cloud Vault'}
          </Text>
        </View>

        <View
          className="px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: isAuthenticated ? 'rgba(34, 197, 94, 0.15)' : 'rgba(234, 179, 8, 0.15)',
          }}
        >
          <Text
            className="text-[10px] font-semibold"
            style={{ color: isAuthenticated ? '#4ade80' : '#facc15' }}
          >
            {isAuthenticated ? 'Connected' : isGuest ? 'Guest Scholar' : 'Offline'}
          </Text>
        </View>
      </View>

      {/* Error notice if any */}
      {errorNotice && (
        <View className="bg-red-950/60 border border-red-500/40 rounded-xl p-3 mb-3 flex-row items-center justify-between">
          <Text className="text-xs text-red-200 flex-1 pr-2">
            {errorNotice}
          </Text>
          <TouchableOpacity onPress={clearError}>
            <MaterialIcons name="close" size={16} color={colors.error} />
          </TouchableOpacity>
        </View>
      )}

      {isAuthenticated ? (
        <View className="space-y-3">
          <View className="bg-surface-container rounded-xl p-3 border border-outline">
            <Text className="text-[10px] text-on-surface-variant uppercase tracking-wider font-medium">
              Signed in as
            </Text>
            <Text className="text-xs text-on-surface font-medium mt-0.5">
              {user?.email || 'Scholar Traveler'}
            </Text>
          </View>

          <TouchableOpacity
            onPress={signOut}
            disabled={isLoading}
            activeOpacity={0.8}
            className="py-2.5 rounded-xl border border-red-500/30 bg-red-950/20 flex-row items-center justify-center gap-2"
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.error} />
            ) : (
              <>
                <MaterialIcons name="logout" size={16} color={colors.error} />
                <Text className="text-xs text-red-400 font-semibold">
                  Sign Out of Account
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View className="space-y-3">
          <Text className="text-xs text-on-surface-variant leading-relaxed">
            Sign in with Google to synchronize your reading streak, saved articles, and custom archetype profile across all your devices.
          </Text>

          {/* Google Sign-In Button */}
          <TouchableOpacity
            onPress={signInWithGoogle}
            disabled={isLoading}
            activeOpacity={0.85}
            className="py-3 px-4 rounded-xl flex-row items-center justify-center gap-2.5 bg-surface-container border border-primary/50 shadow-md"
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <MaterialIcons name="account-circle" size={18} color={colors.primary} />
                <Text className="text-xs text-on-surface font-semibold" style={typography.medium}>
                  Sign In with Google
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Guest Mode fallback */}
          {!isGuest && (
            <TouchableOpacity
              onPress={signInAsGuest}
              activeOpacity={0.8}
              className="py-2.5 rounded-xl border border-outline bg-surface-container items-center"
            >
              <Text className="text-xs text-on-surface-variant font-medium">
                Continue as Guest Explorer (Marcus Vance)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}
