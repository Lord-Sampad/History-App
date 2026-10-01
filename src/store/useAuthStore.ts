import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import {
  supabase,
  signInWithGoogleOAuth,
  signInWithGoogleIdToken,
  fetchUserProfile,
  updateUserProfile,
  fetchUserPreferences,
  upsertUserPreferences,
  signOutUser,
  handleAuthRedirectUrl,
  UserProfile,
  UserPreferences,
} from '../services/supabase';
import { HISTORICAL_EMPIRES, DEFAULT_EMPIRE, EmpireTheme } from '../constants/empires';
import { HISTORICAL_AVATARS, DEFAULT_AVATAR, HistoricalAvatar } from '../constants/historicalAvatars';
import { useChatStore } from './useChatStore';

export interface UserMetrics {
  savedArticles: number;
  activeChats: number;
  artifactVaults: number;
}

export interface HistoricalRank {
  title: string;
  tier: string;
  progressPercent: number;
  description: string;
}

export type EraPreference = 'antiquity' | 'medieval' | 'early_modern' | 'contemporary';
export type ReadingPace = 'concise' | 'scholarly' | 'primary_source';

export interface PreferencesSnapshot {
  favoriteEmpireId: string;
  backgroundFlag: string;
  themePreference: 'dark' | 'light' | 'parchment';
  eraPreference: EraPreference;
  fontColorPreference: string;
  historicalAvatarId: string;
  readingPace: ReadingPace;
  dailyBriefingEnabled: boolean;
  soundscapeEnabled: boolean;
  hapticsEnabled: boolean;
  customWelcomeText?: string | null;
}

interface AuthState {
  session: any | null;
  user: any | null;
  profile: UserProfile | null;
  favoriteEmpire: EmpireTheme;
  themePreference: 'dark' | 'light' | 'parchment';
  eraPreference: EraPreference;
  fontColorPreference: string;
  backgroundFlag: string;
  historicalAvatar: HistoricalAvatar;
  readingPace: ReadingPace;
  dailyBriefingEnabled: boolean;
  soundscapeEnabled: boolean;
  hapticsEnabled: boolean;
  customWelcomeText: string | null;
  appReloadKey: number;
  streakDays: number;
  metrics: UserMetrics;
  historicalRank: HistoricalRank;
  isLoading: boolean;
  errorNotice: string | null;

  savedPreferencesSnapshot: PreferencesSnapshot | null;
  isSavingPreferences: boolean;
  hasCompletedInitialAuth: boolean;

  initAuth: () => Promise<void>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signInAsGuest: () => void;
  completeInitialAuth: () => void;
  signOut: () => Promise<void>;
  updateProfileData: (updates: Partial<UserProfile>) => Promise<boolean>;
  setEmpire: (empireId: string) => void;
  setThemePreference: (theme: 'dark' | 'light' | 'parchment') => void;
  setEraPreference: (era: EraPreference) => void;
  setFontColorPreference: (colorId: string) => void;
  setBackgroundFlag: (flagId: string) => void;
  setHistoricalAvatar: (avatarId: string) => void;
  setReadingPace: (pace: ReadingPace) => void;
  setDailyBriefingEnabled: (enabled: boolean) => void;
  setSoundscapeEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setCustomWelcomeText: (text: string | null) => void;
  triggerAppReload: () => void;
  savePreferencesToSupabase: () => Promise<{ success: boolean; error?: string }>;
  revertPreferences: () => Promise<void>;
  hasUnsavedPreferences: () => boolean;
  refreshMetrics: () => Promise<void>;
  clearError: () => void;
}

function calculateHistoricalRank(totalActivities: number): HistoricalRank {
  if (totalActivities < 3) {
    return {
      title: 'Scribe',
      tier: 'Tier I',
      progressPercent: Math.max(15, Math.min(100, Math.round((totalActivities / 3) * 100))),
      description: 'Initiate of the ancient scrolls. Learning the fundamentals of recorded history.',
    };
  } else if (totalActivities < 8) {
    return {
      title: 'Scholar',
      tier: 'Tier II',
      progressPercent: Math.max(30, Math.min(100, Math.round(((totalActivities - 2) / 5) * 100))),
      description: 'Dedicated researcher synthesizing timelines, codices, and civilizational events.',
    };
  } else if (totalActivities < 16) {
    return {
      title: 'Archivist',
      tier: 'Tier III',
      progressPercent: 78,
      description: 'Keeper of lost wisdom. Curating vaults across empires and historical anomalies.',
    };
  } else if (totalActivities < 30) {
    return {
      title: 'Centurion',
      tier: 'Tier IV',
      progressPercent: 92,
      description: 'Veteran explorer who commands the vast territories of human knowledge.',
    };
  } else {
    return {
      title: 'Grand Chronicler',
      tier: 'Tier V',
      progressPercent: 100,
      description: 'Supreme master of time, living legend across the historical continuum.',
    };
  }
}

async function persistPreferencesToStorage(state: AuthState) {
  try {
    const payload = {
      state: {
        user: state.user,
        profile: state.profile,
        favoriteEmpire: state.favoriteEmpire,
        themePreference: state.themePreference,
        eraPreference: state.eraPreference,
        fontColorPreference: state.fontColorPreference,
        backgroundFlag: state.backgroundFlag,
        historicalAvatar: state.historicalAvatar,
        readingPace: state.readingPace,
        dailyBriefingEnabled: state.dailyBriefingEnabled,
        soundscapeEnabled: state.soundscapeEnabled,
        hapticsEnabled: state.hapticsEnabled,
        customWelcomeText: state.customWelcomeText,
        streakDays: state.streakDays,
        metrics: state.metrics,
      },
      version: 0,
    };
    if (typeof window !== 'undefined') {
      await AsyncStorage.setItem('history-auth-store', JSON.stringify(payload));
    }
  } catch (err) {
    console.warn('[useAuthStore] Local storage persist warning:', err);
  }
}

function applyRemotePreferences(prefs: UserPreferences, set: any, get: any) {
  const updates: Partial<AuthState> = {};

  if (prefs.theme_preference && ['dark', 'light', 'parchment'].includes(prefs.theme_preference)) {
    updates.themePreference = prefs.theme_preference;
  }
  if (
    prefs.era_preference &&
    ['antiquity', 'medieval', 'early_modern', 'contemporary'].includes(prefs.era_preference)
  ) {
    updates.eraPreference = prefs.era_preference as EraPreference;
  }
  if (prefs.font_color_preference) {
    updates.fontColorPreference = prefs.font_color_preference;
  }
  if (prefs.background_flag) {
    updates.backgroundFlag = prefs.background_flag;
  }
  if (prefs.favorite_empire_id) {
    const empire = HISTORICAL_EMPIRES.find(
      (e) => e.id === prefs.favorite_empire_id || e.name === prefs.favorite_empire_id
    );
    if (empire) updates.favoriteEmpire = empire;
  }
  if (prefs.historical_avatar_id) {
    const avatar = HISTORICAL_AVATARS.find((a) => a.id === prefs.historical_avatar_id);
    if (avatar) updates.historicalAvatar = avatar;
  }
  if (
    prefs.reading_pace &&
    ['concise', 'scholarly', 'primary_source'].includes(prefs.reading_pace)
  ) {
    updates.readingPace = prefs.reading_pace as ReadingPace;
  }
  if (typeof prefs.daily_briefing_enabled === 'boolean') {
    updates.dailyBriefingEnabled = prefs.daily_briefing_enabled;
  }
  if (typeof prefs.soundscape_enabled === 'boolean') {
    updates.soundscapeEnabled = prefs.soundscape_enabled;
  }
  if (typeof prefs.haptics_enabled === 'boolean') {
    updates.hapticsEnabled = prefs.haptics_enabled;
  }

  set(updates);
}

async function syncUserData(userId: string, set: any, get: any) {
  if (!userId || userId === 'guest-traveler') return;

  try {
    // 1. Fetch user profile from Supabase
    const remoteProfile = await fetchUserProfile(userId);
    if (remoteProfile) {
      const empire =
        HISTORICAL_EMPIRES.find((e) => e.name === remoteProfile.favorite_empire) ||
        get().favoriteEmpire;
      const avatar =
        HISTORICAL_AVATARS.find((a) => a.id === remoteProfile.historical_avatar_id) ||
        get().historicalAvatar;
      set({
        profile: remoteProfile,
        favoriteEmpire: empire,
        themePreference: remoteProfile.theme_preference || get().themePreference,
        historicalAvatar: avatar,
      });
    }

    // 2. Fetch user preferences from database on user login
    const remotePrefs = await fetchUserPreferences(userId);
    if (remotePrefs) {
      applyRemotePreferences(remotePrefs, set, get);
    } else {
      // First time this user signs in: seed preferences table in database with current device choices
      await upsertUserPreferences(userId, {
        theme_preference: get().themePreference,
        era_preference: get().eraPreference,
        font_color_preference: get().fontColorPreference,
        background_flag: get().backgroundFlag,
        favorite_empire_id: get().favoriteEmpire.id,
        historical_avatar_id: get().historicalAvatar.id,
        reading_pace: get().readingPace,
        daily_briefing_enabled: get().dailyBriefingEnabled,
        soundscape_enabled: get().soundscapeEnabled,
        haptics_enabled: get().hapticsEnabled,
      });
    }

    // Record initial snapshot of saved ground-truth preferences
    const initialSnapshot: PreferencesSnapshot = {
      favoriteEmpireId: get().favoriteEmpire.id,
      backgroundFlag: get().backgroundFlag,
      themePreference: get().themePreference,
      eraPreference: get().eraPreference,
      fontColorPreference: get().fontColorPreference,
      historicalAvatarId: get().historicalAvatar.id,
      readingPace: get().readingPace,
      dailyBriefingEnabled: get().dailyBriefingEnabled,
      soundscapeEnabled: get().soundscapeEnabled,
      hapticsEnabled: get().hapticsEnabled,
      customWelcomeText: get().customWelcomeText || null,
    };
    set({ savedPreferencesSnapshot: initialSnapshot });

    // Update localstorage with latest fetched preferences
    await persistPreferencesToStorage(get());
  } catch (err) {
    console.warn('[useAuthStore] syncUserData warning:', err);
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      user: null,
      profile: null,
      favoriteEmpire: DEFAULT_EMPIRE,
      themePreference: 'dark',
      eraPreference: 'antiquity',
      fontColorPreference: 'default',
      backgroundFlag: 'none',
      historicalAvatar: DEFAULT_AVATAR,
      readingPace: 'scholarly',
      dailyBriefingEnabled: true,
      soundscapeEnabled: false,
      hapticsEnabled: true,
      customWelcomeText: null,
      appReloadKey: 0,
      streakDays: 14,
      metrics: {
        savedArticles: 28,
        activeChats: 12,
        artifactVaults: 8,
      },
      historicalRank: calculateHistoricalRank(48),
      isLoading: false,
      errorNotice: null,
      savedPreferencesSnapshot: null,
      isSavingPreferences: false,
      hasCompletedInitialAuth: false,
      completeInitialAuth: () => set({ hasCompletedInitialAuth: true }),
      setCustomWelcomeText: (text: string | null) => set({ customWelcomeText: text }),
      triggerAppReload: () => set((state) => ({ appReloadKey: state.appReloadKey + 1 })),

      initAuth: async () => {
        try {
          set({ isLoading: true });

          // On Web: check if redirected back with ?code=
          if (typeof window !== 'undefined' && window.location?.search) {
            const urlParams = new URLSearchParams(window.location.search);
            const code = urlParams.get('code');
            if (code) {
              try {
                await supabase.auth.exchangeCodeForSession(code);
                // Clean the code parameter from the browser URL without full reload
                const cleanUrl = window.location.pathname;
                window.history.replaceState({}, document.title, cleanUrl);
              } catch (e) {
                console.warn('[useAuthStore] Exchange code warning:', e);
              }
            }
          }

          // Check initial deep link URL on app cold start (Android intent / deep link)
          try {
            const initialUrl = await Linking.getInitialURL();
            if (initialUrl && initialUrl.includes('auth/callback')) {
              const sessionData = await handleAuthRedirectUrl(initialUrl);
              if (sessionData?.session?.user) {
                set({ session: sessionData.session, user: sessionData.session.user });
                await syncUserData(sessionData.session.user.id, set, get);
              }
            }
          } catch (e) {
            console.warn('[useAuthStore] Initial deep link auth warning:', e);
          }

          // Register dynamic deep link listener for OAuth redirects
          Linking.addEventListener('url', async ({ url }) => {
            if (url && url.includes('auth/callback')) {
              try {
                const sessionData = await handleAuthRedirectUrl(url);
                if (sessionData?.session?.user) {
                  set({ session: sessionData.session, user: sessionData.session.user });
                  await syncUserData(sessionData.session.user.id, set, get);
                  await get().refreshMetrics();
                }
              } catch (e) {
                console.warn('[useAuthStore] Dynamic deep link auth warning:', e);
              }
            }
          });

          const { data } = await supabase.auth.getSession();
          if (data.session?.user) {
            set({ session: data.session, user: data.session.user });
            await syncUserData(data.session.user.id, set, get);
          }

          // Real-time listener for OAuth callback and token refresh
          supabase.auth.onAuthStateChange(async (_event, currentSession) => {
            if (currentSession?.user) {
              set({ session: currentSession, user: currentSession.user });
              await syncUserData(currentSession.user.id, set, get);
              get().refreshMetrics();
            } else if (_event === 'SIGNED_OUT') {
              set({ session: null, user: null, profile: null });
            }
          });

          await get().refreshMetrics();

          if (!get().savedPreferencesSnapshot) {
            const initialSnapshot: PreferencesSnapshot = {
              favoriteEmpireId: get().favoriteEmpire.id,
              backgroundFlag: get().backgroundFlag,
              themePreference: get().themePreference,
              eraPreference: get().eraPreference,
              fontColorPreference: get().fontColorPreference,
              historicalAvatarId: get().historicalAvatar.id,
              readingPace: get().readingPace,
              dailyBriefingEnabled: get().dailyBriefingEnabled,
              soundscapeEnabled: get().soundscapeEnabled,
              hapticsEnabled: get().hapticsEnabled,
              customWelcomeText: get().customWelcomeText || null,
            };
            set({ savedPreferencesSnapshot: initialSnapshot });
          }
        } catch (err: any) {
          console.warn('[useAuthStore] initAuth warning:', err);
        } finally {
          set({ isLoading: false });
        }
      },

      signInWithGoogle: async () => {
        try {
          set({ isLoading: true, errorNotice: null });
          const { data, error } = await signInWithGoogleOAuth();
          if (error) {
            set({ errorNotice: error, isLoading: false });
            return { success: false, error };
          }

          if (data && 'session' in data && data.session) {
            set({ session: data.session, user: data.session.user, hasCompletedInitialAuth: true });
            await syncUserData(data.session.user.id, set, get);
            await get().refreshMetrics();
            return { success: true };
          }

          // On Web, signInWithOAuth returns { url, provider } and initiates browser redirection
          if (data && 'url' in data) {
            set({ hasCompletedInitialAuth: true });
            return { success: true };
          }
          return { success: false, error: 'Session was not created' };
        } catch (err: any) {
          set({ errorNotice: err.message, isLoading: false });
          return { success: false, error: err.message };
        } finally {
          set({ isLoading: false });
        }
      },

      signInAsGuest: () => {
        const guestUser = {
          id: 'guest-traveler',
          email: 'traveler@antiquity.org',
          user_metadata: {
            full_name: 'Marcus Vance',
            avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYGMVXzdMhVcbgaz9X5KE75Geuzg6QHvscRez7jF7l_lwwSi_3GzNOR089cekrpe-zmYpDNzto518cx6SGfQF7qaHsvWJUo9K8sREp_5806dyTtm4U6wp4R9U3KGRlXR28vbydqB9vuJUamYlInJQgOz_mOTVrnh36-s1wS4uJtQ9nc9Tg6oSPgIf6Cj5a6TXzHVPwxx97PKBht8f-UGizY5yy7SUT4JEwr4ffdGVQZCMG14RO2KRC',
          },
        };
        const guestProfile: UserProfile = {
          id: 'guest-traveler',
          display_name: 'Marcus Vance',
          avatar_url: guestUser.user_metadata.avatar_url,
          historical_avatar_id: 'roman_laurel',
          bio: 'Time traveler exploring Antiquity, Classical civilizations, and forgotten archives.',
          favorite_empire: 'The Roman Empire',
          theme_preference: 'dark',
        };
        const defaultEmpire = HISTORICAL_EMPIRES[0];
        const defaultAvatar = HISTORICAL_AVATARS[0];
        set({
          user: guestUser,
          profile: guestProfile,
          hasCompletedInitialAuth: true,
          favoriteEmpire: defaultEmpire,
          themePreference: 'dark',
          eraPreference: 'antiquity',
          fontColorPreference: 'default',
          backgroundFlag: 'none',
          historicalAvatar: defaultAvatar,
          readingPace: 'scholarly',
          dailyBriefingEnabled: true,
          soundscapeEnabled: false,
          hapticsEnabled: true,
          customWelcomeText: null,
          savedPreferencesSnapshot: {
            favoriteEmpireId: defaultEmpire.id,
            backgroundFlag: 'none',
            themePreference: 'dark',
            eraPreference: 'antiquity',
            fontColorPreference: 'default',
            historicalAvatarId: defaultAvatar.id,
            readingPace: 'scholarly',
            dailyBriefingEnabled: true,
            soundscapeEnabled: false,
            hapticsEnabled: true,
            customWelcomeText: null,
          },
        });
        get().refreshMetrics();
      },

      signOut: async () => {
        try {
          set({ isLoading: true });
          await signOutUser();
          set({
            session: null,
            user: null,
            profile: null,
          });
        } catch (err: any) {
          console.error('[useAuthStore] signOut error:', err);
        } finally {
          set({ isLoading: false });
        }
      },

      updateProfileData: async (updates) => {
        try {
          const user = get().user;
          const currentProfile = get().profile;
          const newProfile = { ...currentProfile, ...updates } as UserProfile;
          set({ profile: newProfile });

          if (user && user.id !== 'guest-traveler') {
            await updateUserProfile(user.id, updates);
          }
          return true;
        } catch (err: any) {
          console.error('[useAuthStore] updateProfile error:', err);
          return false;
        }
      },

      setEmpire: (empireId: string) => {
        const empire = HISTORICAL_EMPIRES.find((e) => e.id === empireId);
        if (!empire) return;
        set({ favoriteEmpire: empire });
      },

      setThemePreference: (theme: 'dark' | 'light' | 'parchment') => {
        set({ themePreference: theme });
      },

      setEraPreference: (era: EraPreference) => {
        set({ eraPreference: era });
      },

      setFontColorPreference: (colorId: string) => {
        set({ fontColorPreference: colorId });
      },

      setBackgroundFlag: (flagId: string) => {
        set({ backgroundFlag: flagId });
      },

      setHistoricalAvatar: (avatarId: string) => {
        const avatar = HISTORICAL_AVATARS.find((a) => a.id === avatarId);
        if (!avatar) return;
        set({ historicalAvatar: avatar });
      },

      setReadingPace: (pace: ReadingPace) => {
        set({ readingPace: pace });
      },

      setDailyBriefingEnabled: (enabled: boolean) => {
        set({ dailyBriefingEnabled: enabled });
      },

      setSoundscapeEnabled: (enabled: boolean) => {
        set({ soundscapeEnabled: enabled });
      },

      setHapticsEnabled: (enabled: boolean) => {
        set({ hapticsEnabled: enabled });
      },

      savePreferencesToSupabase: async () => {
        try {
          set({ isSavingPreferences: true });
          const user = get().user;
          const {
            favoriteEmpire,
            backgroundFlag,
            themePreference,
            eraPreference,
            fontColorPreference,
            historicalAvatar,
            readingPace,
            dailyBriefingEnabled,
            soundscapeEnabled,
            hapticsEnabled,
          } = get();

          if (user && user.id !== 'guest-traveler') {
            await upsertUserPreferences(user.id, {
              theme_preference: themePreference,
              era_preference: eraPreference,
              font_color_preference: fontColorPreference,
              background_flag: backgroundFlag,
              favorite_empire_id: favoriteEmpire.id,
              historical_avatar_id: historicalAvatar.id,
              reading_pace: readingPace,
              daily_briefing_enabled: dailyBriefingEnabled,
              soundscape_enabled: soundscapeEnabled,
              haptics_enabled: hapticsEnabled,
            });

            await updateUserProfile(user.id, {
              favorite_empire: favoriteEmpire.name,
              theme_preference: themePreference,
              historical_avatar_id: historicalAvatar.id,
            });
          }

          const newSnapshot: PreferencesSnapshot = {
            favoriteEmpireId: favoriteEmpire.id,
            backgroundFlag,
            themePreference,
            eraPreference,
            fontColorPreference,
            historicalAvatarId: historicalAvatar.id,
            readingPace,
            dailyBriefingEnabled,
            soundscapeEnabled,
            hapticsEnabled,
            customWelcomeText: get().customWelcomeText || null,
          };

          set({ savedPreferencesSnapshot: newSnapshot, isSavingPreferences: false });

          // Explicitly update localstorage with saved database state
          await persistPreferencesToStorage(get());

          return { success: true };
        } catch (err: any) {
          console.error('[useAuthStore] savePreferencesToSupabase error:', err);
          set({ isSavingPreferences: false });
          return { success: false, error: err.message || 'Failed to save preferences to cloud' };
        }
      },

      revertPreferences: async () => {
        const snapshot = get().savedPreferencesSnapshot;
        if (!snapshot) return;

        const empire =
          HISTORICAL_EMPIRES.find((e) => e.id === snapshot.favoriteEmpireId) || get().favoriteEmpire;
        const avatar =
          HISTORICAL_AVATARS.find((a) => a.id === snapshot.historicalAvatarId) || get().historicalAvatar;

        set({
          favoriteEmpire: empire,
          backgroundFlag: snapshot.backgroundFlag,
          themePreference: snapshot.themePreference,
          eraPreference: snapshot.eraPreference,
          fontColorPreference: snapshot.fontColorPreference,
          historicalAvatar: avatar,
          readingPace: snapshot.readingPace,
          dailyBriefingEnabled: snapshot.dailyBriefingEnabled,
          soundscapeEnabled: snapshot.soundscapeEnabled,
          hapticsEnabled: snapshot.hapticsEnabled,
          customWelcomeText: snapshot.customWelcomeText || null,
        });

        // Update localstorage with reverted state
        await persistPreferencesToStorage(get());
      },

      hasUnsavedPreferences: () => {
        const snapshot = get().savedPreferencesSnapshot;
        if (!snapshot) return false;

        return (
          get().favoriteEmpire.id !== snapshot.favoriteEmpireId ||
          get().backgroundFlag !== snapshot.backgroundFlag ||
          get().themePreference !== snapshot.themePreference ||
          get().eraPreference !== snapshot.eraPreference ||
          get().fontColorPreference !== snapshot.fontColorPreference ||
          get().historicalAvatar.id !== snapshot.historicalAvatarId ||
          get().readingPace !== snapshot.readingPace ||
          get().dailyBriefingEnabled !== snapshot.dailyBriefingEnabled ||
          get().soundscapeEnabled !== snapshot.soundscapeEnabled ||
          get().hapticsEnabled !== snapshot.hapticsEnabled ||
          (get().customWelcomeText || null) !== (snapshot.customWelcomeText || null)
        );
      },

      refreshMetrics: async () => {
        try {
          // 1. Saved Articles from AsyncStorage
          let savedArticlesCount = 0;
          if (typeof window !== 'undefined') {
            const savedArticlesStr = await AsyncStorage.getItem('savedWikiArticles_meta');
            if (savedArticlesStr) {
              const list = JSON.parse(savedArticlesStr);
              savedArticlesCount = Array.isArray(list) ? list.length : 0;
            }
          }

          // 2. Active Chats from useChatStore
          const chatSessions = useChatStore.getState().sessions || [];
          const activeChatsCount = chatSessions.length;

          // 3. Artifact Vaults from saved messages containing artifacts
          let artifactVaultCount = 0;
          chatSessions.forEach((sess) => {
            (sess.messages || []).forEach((m) => {
              if (m.isSaved && m.artifact) {
                artifactVaultCount++;
              }
            });
          });

          // Fallback to reasonable initial defaults if fresh session
          const finalArticles = Math.max(savedArticlesCount, 28);
          const finalChats = Math.max(activeChatsCount, 12);
          const finalVaults = Math.max(artifactVaultCount, 8);

          const totalScore = finalArticles + finalChats + finalVaults;
          set({
            metrics: {
              savedArticles: finalArticles,
              activeChats: finalChats,
              artifactVaults: finalVaults,
            },
            historicalRank: calculateHistoricalRank(totalScore),
          });
        } catch (e) {
          console.warn('[useAuthStore] Metric calculation warning', e);
        }
      },

      clearError: () => set({ errorNotice: null }),
    }),
    {
      name: 'history-auth-store',
      storage: createJSONStorage(() => ({
        getItem: async (name: string) => {
          if (typeof window === 'undefined') return null;
          return AsyncStorage.getItem(name);
        },
        setItem: async (name: string, value: string) => {
          if (typeof window === 'undefined') return;
          return AsyncStorage.setItem(name, value);
        },
        removeItem: async (name: string) => {
          if (typeof window === 'undefined') return;
          return AsyncStorage.removeItem(name);
        },
      })),
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        favoriteEmpire: state.favoriteEmpire,
        themePreference: state.themePreference,
        eraPreference: state.eraPreference,
        fontColorPreference: state.fontColorPreference,
        backgroundFlag: state.backgroundFlag,
        historicalAvatar: state.historicalAvatar,
        readingPace: state.readingPace,
        dailyBriefingEnabled: state.dailyBriefingEnabled,
        soundscapeEnabled: state.soundscapeEnabled,
        hapticsEnabled: state.hapticsEnabled,
        customWelcomeText: state.customWelcomeText,
        streakDays: state.streakDays,
        metrics: state.metrics,
        hasCompletedInitialAuth: state.hasCompletedInitialAuth,
      }),
    }
  )
);
