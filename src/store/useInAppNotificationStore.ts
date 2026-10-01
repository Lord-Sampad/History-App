import { create } from 'zustand';
import { MaterialIcons } from '@expo/vector-icons';

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  type?: 'info' | 'success' | 'warning' | 'imperial';
  durationMs?: number;
}

interface InAppNotificationState {
  currentNotification: InAppNotification | null;
  showInAppNotification: (notification: Omit<InAppNotification, 'id'>) => void;
  dismissNotification: (id?: string) => void;
}

export const useInAppNotificationStore = create<InAppNotificationState>((set, get) => ({
  currentNotification: null,

  showInAppNotification: (notification) => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newNotification: InAppNotification = {
      id,
      durationMs: 3500,
      ...notification,
    };

    set({ currentNotification: newNotification });
  },

  dismissNotification: (id) => {
    const current = get().currentNotification;
    if (!id || current?.id === id) {
      set({ currentNotification: null });
    }
  },
}));

/**
 * Helper to dispatch an in-app notification from anywhere without hooks
 */
export function triggerInAppNotification(notification: Omit<InAppNotification, 'id'>) {
  useInAppNotificationStore.getState().showInAppNotification(notification);
}
