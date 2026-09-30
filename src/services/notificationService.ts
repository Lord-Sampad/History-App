import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let notificationsModule: typeof import('expo-notifications') | null = null;

function getNotifications(): typeof import('expo-notifications') | null {
  if (isExpoGo) return null;
  if (!notificationsModule) {
    try {
      notificationsModule = require('expo-notifications');
      notificationsModule?.setNotificationHandler({
        handleNotification: async () => ({
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    } catch (e) {
      console.warn('Notifications handler not supported in this environment:', e);
      notificationsModule = null;
    }
  }
  return notificationsModule;
}

let isInitialized = false;

/**
 * Request notification permissions across platforms gracefully
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = getNotifications();
  if (!Notifications) return false;

  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        const res = await Notification.requestPermission();
        return res === 'granted';
      }
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch (err) {
    console.warn('Failed to obtain notification permissions:', err);
    return false;
  }
}

/**
 * Set up Android notification channels and request permissions
 */
export async function initNotifications() {
  const Notifications = getNotifications();
  if (!Notifications) return;
  if (isInitialized) return;
  isInitialized = true;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'General Announcements',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#e9c176',
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('downloads', {
        name: 'Download Updates',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 150, 150, 150],
        lightColor: '#e9c176',
      });

      await Notifications.setNotificationChannelAsync('history-events', {
        name: 'Historical Anniversaries',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#e9c176',
        sound: 'default',
      });
    }

    await requestNotificationPermissions();
  } catch (e) {
    console.warn('Notification channel initialization error:', e);
  }
}

/**
 * Send an in-app welcome push notification
 */
export async function sendWelcomeNotification(greetingTitle: string, userName: string) {
  const Notifications = getNotifications();
  if (!Notifications) return;

  try {
    await initNotifications();
    const cleanUser = userName || 'Historian';
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `🏛️ History App • Welcome, ${greetingTitle}`,
        body: `${cleanUser}, the imperial archives and historical chronicles are prepared for your discovery.`,
        data: { type: 'welcome' },
        sound: true,
      },
      trigger: null,
    });
  } catch (error) {
    console.warn('Could not display welcome notification:', error);
  }
}

/**
 * Send push notification when an image or media file finishes downloading
 */
export async function sendDownloadCompleteNotification(mediaTitle?: string) {
  const Notifications = getNotifications();
  if (!Notifications) return;

  try {
    await initNotifications();
    const cleanTitle = mediaTitle?.trim() || 'Historical Relic';
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📥 Download Complete',
        body: `"${cleanTitle}" was saved to your device gallery under History Archives.`,
        data: { type: 'download_complete' },
        sound: true,
      },
      trigger: null,
    });
  } catch (error) {
    console.warn('Could not display download notification:', error);
  }
}

/**
 * Schedule a push notification for a specific custom anniversary on that specific date
 */
export async function scheduleCustomEventNotification(event: {
  id: string;
  title: string;
  year: string;
  month: number;
  day: number;
}): Promise<string | undefined> {
  const Notifications = getNotifications();
  if (!Notifications) return undefined;

  try {
    await initNotifications();

    if (Platform.OS === 'web') {
      return `web-event-${event.id}`;
    }

    // Schedule on device notification bar for that specific month and day at 9:00 AM
    const notifId = await Notifications.scheduleNotificationAsync({
      identifier: `history-event-${event.id}`,
      content: {
        title: `📜 On This Day • ${event.year}`,
        body: `${event.title}: An anniversary recorded in your historical archives.`,
        data: { eventId: event.id, url: '/today' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        month: event.month,
        day: event.day,
        hour: 9,
        minute: 0,
        repeats: true,
      },
    });

    return notifId;
  } catch (err) {
    console.warn('Failed to schedule event notification:', err);
    return undefined;
  }
}

/**
 * Cancel a scheduled push notification when a custom event is deleted
 */
export async function cancelCustomEventNotification(eventId: string) {
  const Notifications = getNotifications();
  if (!Notifications) return;

  try {
    if (Platform.OS !== 'web') {
      await Notifications.cancelScheduledNotificationAsync(`history-event-${eventId}`);
    }
  } catch (e) {
    console.warn('Error canceling scheduled notification:', e);
  }
}
