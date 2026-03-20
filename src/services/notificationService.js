import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import { NOTIFICATION_CHANNELS } from '../utils/constants';

/**
 * Request notification permissions
 */
export const requestNotificationPermission = async () => {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;
  return enabled;
};

/**
 * Get FCM token
 */
export const getFCMToken = async () => {
  try {
    const token = await messaging().getToken();
    return token;
  } catch (error) {
    console.error('Failed to get FCM token:', error);
    return null;
  }
};

/**
 * Subscribe to couple-specific topic
 */
export const subscribeToCoupleNotifications = async (coupleId) => {
  try {
    await messaging().subscribeToTopic(`couple_${coupleId}`);
    await messaging().subscribeToTopic('daily_prompts');
  } catch (error) {
    console.error('Failed to subscribe to topics:', error);
  }
};

/**
 * Unsubscribe from couple notifications
 */
export const unsubscribeFromCoupleNotifications = async (coupleId) => {
  try {
    await messaging().unsubscribeFromTopic(`couple_${coupleId}`);
  } catch (error) {
    console.error('Failed to unsubscribe:', error);
  }
};

/**
 * Handle foreground notification
 */
export const setupForegroundHandler = (onNotification) => {
  return messaging().onMessage(async (remoteMessage) => {
    if (onNotification) {
      onNotification(remoteMessage);
    }
  });
};

/**
 * Handle notification tap (app in background)
 */
export const setupNotificationOpenedHandler = (onNotificationOpened) => {
  return messaging().onNotificationOpenedApp((remoteMessage) => {
    if (onNotificationOpened) {
      onNotificationOpened(remoteMessage);
    }
  });
};

/**
 * Check if app was opened from a notification
 */
export const getInitialNotification = async () => {
  const remoteMessage = await messaging().getInitialNotification();
  return remoteMessage;
};

/**
 * Parse notification data for navigation
 */
export const getNavigationFromNotification = (remoteMessage) => {
  if (!remoteMessage?.data) return null;

  const { type, drawingId, coupleId, wallpaperId } = remoteMessage.data;

  switch (type) {
    case 'drawing_invite':
      return { screen: 'CollaborativeCanvas', params: { coupleId } };
    case 'drawing_revealed':
      return { screen: 'BlindReveal', params: { drawingId } };
    case 'wallpaper_updated':
      return { screen: 'ActiveWallpaper', params: { wallpaperId } };
    case 'daily_prompt':
      return { screen: 'ModeSelection', params: {} };
    case 'pair_request':
      return { screen: 'Home', params: {} };
    case 'gallery_liked':
      return { screen: 'Gallery', params: {} };
    default:
      return { screen: 'Home', params: {} };
  }
};

/**
 * Create Android notification channels
 */
export const createNotificationChannels = async () => {
  if (Platform.OS !== 'android') return;

  // Android 8+ requires notification channels
  // These are created in the native code but we define them here for reference
  const channels = [
    {
      id: NOTIFICATION_CHANNELS.DRAWING,
      name: 'Drawing Notifications',
      description: 'Notifications about drawing activities',
    },
    {
      id: NOTIFICATION_CHANNELS.WALLPAPER,
      name: 'Wallpaper Updates',
      description: 'Notifications about wallpaper changes',
    },
    {
      id: NOTIFICATION_CHANNELS.DAILY,
      name: 'Daily Prompts',
      description: 'Daily drawing prompt notifications',
    },
    {
      id: NOTIFICATION_CHANNELS.STREAK,
      name: 'Streak Reminders',
      description: 'Streak maintenance reminders',
    },
    {
      id: NOTIFICATION_CHANNELS.SOCIAL,
      name: 'Social',
      description: 'Pairing and community notifications',
    },
  ];

  return channels;
};
