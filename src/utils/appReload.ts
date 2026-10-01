import { Platform, DevSettings } from 'react-native';
import { useAuthStore } from '../store/useAuthStore';

/**
 * Cleanly reloads the application:
 * - On Web: performs full window reload
 * - In Development: uses DevSettings.reload() to re-bundle if available
 * - On Mobile / Production: triggers appReloadKey increment, remounting all navigation, layouts, and typography
 */
export function reloadApp() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.location.reload();
    return;
  }

  if (__DEV__ && DevSettings && typeof (DevSettings as any).reload === 'function') {
    try {
      (DevSettings as any).reload();
      return;
    } catch (e) {
      console.warn('[reloadApp] DevSettings reload fallback:', e);
    }
  }

  // Remount root hierarchy across React Native
  useAuthStore.getState().triggerAppReload();
}
