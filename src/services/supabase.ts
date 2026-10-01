import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

// Complete any pending auth session from WebBrowser redirect
WebBrowser.maybeCompleteAuthSession();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://zdfpbqefonbgzolhncgp.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkZnBicWVmb25iZ3pvbGhuY2dwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAyNjAxMjksImV4cCI6MjEwNTgzNjEyOX0.d0E_LGmX_Nb9b1bXFunrNlW4sMA4c_nIjnvdHWqbQ-c';

export interface UserProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  historical_avatar_id: string | null;
  bio: string | null;
  favorite_empire: string;
  theme_preference: 'dark' | 'light' | 'parchment';
  created_at?: string;
  updated_at?: string;
}

export interface UserPreferences {
  user_id: string;
  theme_preference: 'dark' | 'light' | 'parchment';
  era_preference: 'antiquity' | 'medieval' | 'early_modern' | 'contemporary';
  font_color_preference: string;
  background_flag: string;
  favorite_empire_id: string;
  historical_avatar_id: string;
  reading_pace: 'concise' | 'scholarly' | 'primary_source';
  daily_briefing_enabled: boolean;
  soundscape_enabled: boolean;
  haptics_enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

const safeStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {}
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch {}
  },
};

/**
 * Supabase client configured with AsyncStorage for cross-session token persistence.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: safeStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});

/**
 * Exchange native Google ID Token for a Supabase auth session (Phase 1).
 */
export async function signInWithGoogleIdToken(idToken: string) {
  try {
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
    });
    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error('[Supabase Auth] Google ID Token sign in failed:', err);
    return { data: null, error: err.message || 'Google sign in failed' };
  }
}

/**
 * Robust extractor for OAuth parameters from callback URLs (supports hash fragments and query strings).
 */
export function parseAuthUrlParams(urlStr: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (!urlStr) return params;

  try {
    const queryIndex = urlStr.indexOf('?');
    const hashIndex = urlStr.indexOf('#');

    // Parse query params (?code=... or ?error=...)
    if (queryIndex !== -1) {
      const queryEnd = hashIndex !== -1 && hashIndex > queryIndex ? hashIndex : urlStr.length;
      const queryString = urlStr.substring(queryIndex + 1, queryEnd);
      queryString.split('&').forEach((part) => {
        const [k, v] = part.split('=');
        if (k) params[decodeURIComponent(k)] = decodeURIComponent(v || '');
      });
    }

    // Parse hash params (#access_token=...&refresh_token=...)
    if (hashIndex !== -1) {
      const hashString = urlStr.substring(hashIndex + 1);
      hashString.split('&').forEach((part) => {
        const [k, v] = part.split('=');
        if (k) params[decodeURIComponent(k)] = decodeURIComponent(v || '');
      });
    }
  } catch (e) {
    console.warn('[Supabase Auth] parseAuthUrlParams warning:', e);
  }

  return params;
}

/**
 * Handle incoming OAuth redirect URL (from WebBrowser or native deep link intent).
 */
export async function handleAuthRedirectUrl(urlStr: string) {
  if (!urlStr || !urlStr.includes('auth/callback')) return null;
  const params = parseAuthUrlParams(urlStr);

  if (params.error || params.error_description) {
    throw new Error(params.error_description || params.error || 'Authentication failed');
  }

  if (params.code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(params.code);
    if (error) throw error;
    return data;
  }

  if (params.access_token && params.refresh_token) {
    const { data, error } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    if (error) throw error;
    return data;
  }

  return null;
}

/**
 * Browser-based OAuth fallback for Google Sign-In.
 * Handles both Web browser navigation and Mobile (Expo Go / Standalone) redirects with PKCE support.
 */
export async function signInWithGoogleOAuth() {
  try {
    // 1. Web Environment
    if (Platform.OS === 'web') {
      const redirectUrl = typeof window !== 'undefined' ? `${window.location.origin}/saved` : undefined;
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) throw error;
      return { data, error: null };
    }

    // 2. Native Mobile Environment (iOS & Android APK)
    let redirectUrl = 'historyapp://auth/callback';
    try {
      const expoUrl = Linking.createURL('auth/callback', { scheme: 'historyapp' });
      if (expoUrl && expoUrl.includes('://')) {
        redirectUrl = expoUrl;
      }
    } catch {
      redirectUrl = 'historyapp://auth/callback';
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
      },
    });

    if (error) throw error;

    if (data?.url) {
      const res = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
      if (res.type === 'success' && res.url) {
        const sessionData = await handleAuthRedirectUrl(res.url);
        if (sessionData?.session) {
          return { data: sessionData, error: null };
        }
      }
    }
    return { data: null, error: 'Sign in was cancelled or incomplete' };
  } catch (err: any) {
    console.error('[Supabase Auth] OAuth Sign-in error:', err);
    return { data: null, error: err.message || 'Google OAuth failed' };
  }
}

/**
 * Fetch profile data for a specific user ID.
 */
export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.warn('[Supabase Profile] Fetch warning:', error.message);
      return null;
    }
    return data as UserProfile;
  } catch (err) {
    console.error('[Supabase Profile] Fetch error:', err);
    return null;
  }
}

/**
 * Update user profile in Supabase `profiles` table.
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>
): Promise<{ success: boolean; error?: string }> {
  try {
    const payload = {
      ...updates,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', userId);

    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.error('[Supabase Profile] Update error:', err);
    return { success: false, error: err.message || 'Failed to update profile' };
  }
}

/**
 * Fetch preferences for a specific user ID from `user_preferences`.
 */
export async function fetchUserPreferences(userId: string): Promise<UserPreferences | null> {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.warn('[Supabase Preferences] Fetch warning:', error.message);
      return null;
    }
    return data as UserPreferences | null;
  } catch (err) {
    console.error('[Supabase Preferences] Fetch error:', err);
    return null;
  }
}

/**
 * Upsert user preferences in Supabase `user_preferences` table.
 * Used to keep multiple devices synchronized in real-time.
 */
export async function upsertUserPreferences(
  userId: string,
  preferences: Partial<UserPreferences>
): Promise<{ success: boolean; data?: UserPreferences; error?: string }> {
  try {
    const payload = {
      user_id: userId,
      ...preferences,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('user_preferences')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data: data as UserPreferences };
  } catch (err: any) {
    console.error('[Supabase Preferences] Upsert error:', err);
    return { success: false, error: err.message || 'Failed to update preferences' };
  }
}

/**
 * Sign out current authenticated session.
 */
export async function signOutUser() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.error('[Supabase Auth] Sign out error:', err);
    return { success: false, error: err.message };
  }
}
