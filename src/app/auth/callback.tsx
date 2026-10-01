import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import { MaterialIcons } from '@expo/vector-icons';
import { handleAuthRedirectUrl, parseAuthUrlParams } from '../../services/supabase';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';
import { typography } from '../../constants/typography';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const searchParams = useLocalSearchParams();
  const { colors } = useTheme();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function processCallback() {
      try {
        let redirectUrl = '';

        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          redirectUrl = window.location.href;
        } else {
          // Native mobile (Android APK / iOS)
          const initialUrl = await Linking.getInitialURL();
          if (initialUrl && initialUrl.includes('auth/callback')) {
            redirectUrl = initialUrl;
          } else {
            // Reconstruct URL from route search parameters if available
            const paramKeys = Object.keys(searchParams);
            if (paramKeys.length > 0) {
              const query = paramKeys
                .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(String(searchParams[k]))}`)
                .join('&');
              redirectUrl = `historyapp://auth/callback?${query}`;
            }
          }
        }

        if (redirectUrl) {
          const params = parseAuthUrlParams(redirectUrl);
          if (params.error || params.error_description) {
            throw new Error(params.error_description || params.error || 'Authentication was denied or cancelled');
          }

          const sessionData = await handleAuthRedirectUrl(redirectUrl);
          if (sessionData?.session?.user) {
            const authStore = useAuthStore.getState();
            authStore.completeInitialAuth();
            await authStore.initAuth();
          }
        }

        // Check if store already resolved a session
        const currentUser = useAuthStore.getState().user;
        if (currentUser) {
          useAuthStore.getState().completeInitialAuth();
        }

        if (isMounted) {
          setIsProcessing(false);
          // Navigate smoothly to today
          router.replace('/today');
        }
      } catch (err: any) {
        console.warn('[AuthCallback] Error processing auth callback:', err);
        if (isMounted) {
          setIsProcessing(false);
          setErrorMessage(err?.message || 'Authentication could not be completed.');
        }
      }
    }

    processCallback();

    // Fallback safety timeout: never leave user stranded on callback screen
    const timer = setTimeout(() => {
      if (isMounted && isProcessing) {
        setIsProcessing(false);
        router.replace('/today');
      }
    }, 6000);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [router, searchParams, isProcessing]);

  return (
    <View
      className="flex-1 items-center justify-center p-6"
      style={{ backgroundColor: colors.background }}
    >
      {isProcessing ? (
        <View className="items-center max-w-xs">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text
            className="text-base text-primary mt-4 mb-1 text-center"
            style={typography.serif}
          >
            Verifying Historical Credentials
          </Text>
          <Text
            className="text-xs text-on-surface-variant text-center"
            style={typography.regular}
          >
            Synchronizing your chronicle archives with the imperial library...
          </Text>
        </View>
      ) : errorMessage ? (
        <View className="items-center max-w-sm bg-surface-container-low border border-outline rounded-2xl p-6 shadow-xl">
          <MaterialIcons name="error-outline" size={44} color={colors.primary} className="mb-3" />
          <Text
            className="text-base text-primary mb-2 text-center"
            style={typography.serif}
          >
            Authentication Notice
          </Text>
          <Text
            className="text-xs text-on-surface-variant text-center mb-6"
            style={typography.regular}
          >
            {errorMessage}
          </Text>

          <View className="flex-row items-center gap-3 w-full">
            <TouchableOpacity
              onPress={() => router.replace('/today')}
              className="flex-1 py-2.5 rounded-xl bg-primary items-center justify-center"
            >
              <Text className="text-on-primary text-xs" style={typography.semiBold}>
                Continue as Guest
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.replace('/profile')}
              className="flex-1 py-2.5 rounded-xl border border-outline bg-surface-container items-center justify-center"
            >
              <Text className="text-primary text-xs" style={typography.semiBold}>
                Go to Profile
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </View>
  );
}
