import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Notification topics used by Draw Together
// ---------------------------------------------------------------------------

export const TOPICS = {
  /** Global announcements (new features, maintenance, etc.). */
  ANNOUNCEMENTS: 'announcements',
  /** Daily drawing prompt notifications. */
  DAILY_PROMPTS: 'daily_prompts',
  /** Community highlights and featured drawings. */
  COMMUNITY_HIGHLIGHTS: 'community_highlights',
  /** Per-couple topic: `couple_{coupleId}`. */
  couple: (coupleId) => `couple_${coupleId}`,
};

// =========================================================================
//  PERMISSIONS & SETUP
// =========================================================================

/**
 * Request notification permissions from the user.
 * On Android 13+ (API 33) this triggers the system prompt; on iOS it
 * requests provisional or full authorisation.
 *
 * @returns {Promise<{ status: 'granted'|'denied'|'blocked'|'not_determined', enabled: boolean }>}
 */
export async function requestPermission() {
  try {
    const authStatus = await messaging().requestPermission();

    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    let status;
    switch (authStatus) {
      case messaging.AuthorizationStatus.AUTHORIZED:
      case messaging.AuthorizationStatus.PROVISIONAL:
        status = 'granted';
        break;
      case messaging.AuthorizationStatus.DENIED:
        status = 'denied';
        break;
      default:
        status = 'not_determined';
    }

    return { status, enabled };
  } catch (error) {
    console.error('[messagingService] requestPermission error:', error);
    return { status: 'denied', enabled: false };
  }
}

/**
 * Check the current notification permission status without prompting.
 *
 * @returns {Promise<{ status: 'granted'|'denied'|'blocked'|'not_determined', enabled: boolean }>}
 */
export async function checkPermission() {
  const authStatus = await messaging().hasPermission();

  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  let status;
  switch (authStatus) {
    case messaging.AuthorizationStatus.AUTHORIZED:
    case messaging.AuthorizationStatus.PROVISIONAL:
      status = 'granted';
      break;
    case messaging.AuthorizationStatus.DENIED:
      status = 'denied';
      break;
    default:
      status = 'not_determined';
  }

  return { status, enabled };
}

// =========================================================================
//  FCM TOKEN MANAGEMENT
// =========================================================================

/**
 * Get the device's current FCM registration token.
 * On iOS this also registers for remote notifications if needed.
 *
 * @returns {Promise<string>} The FCM token.
 */
export async function getToken() {
  // iOS requires explicit APNs registration.
  if (Platform.OS === 'ios') {
    const isRegistered = messaging().isDeviceRegisteredForRemoteMessages;
    if (!isRegistered) {
      await messaging().registerDeviceForRemoteMessages();
    }
  }

  const token = await messaging().getToken();
  return token;
}

/**
 * Delete the current FCM token. The device will receive a new token
 * the next time `getToken()` is called.
 *
 * @returns {Promise<void>}
 */
export async function deleteToken() {
  await messaging().deleteToken();
}

/**
 * Subscribe to FCM token refresh events. When the token changes you
 * should persist it to your backend (e.g. Firestore user document).
 *
 * @param {(newToken: string) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onTokenRefresh(callback) {
  return messaging().onTokenRefresh(callback);
}

// =========================================================================
//  NOTIFICATION HANDLERS
// =========================================================================

/**
 * Register a handler for notifications received while the app is in the
 * **foreground**. The handler receives the full `RemoteMessage` object.
 *
 * @param {(message: import('@react-native-firebase/messaging').FirebaseMessagingTypes.RemoteMessage) => void} handler
 * @returns {() => void} Unsubscribe function.
 */
export function onForegroundMessage(handler) {
  return messaging().onMessage(handler);
}

/**
 * Register a handler for when the user taps a notification that was
 * displayed while the app was **backgrounded** (but still running).
 * The handler receives the `RemoteMessage` that was tapped.
 *
 * @param {(message: import('@react-native-firebase/messaging').FirebaseMessagingTypes.RemoteMessage) => void} handler
 * @returns {() => void} Unsubscribe function.
 */
export function onNotificationOpened(handler) {
  return messaging().onNotificationOpenedApp(handler);
}

/**
 * Check whether the app was launched by tapping a notification while it was
 * **quit / killed**. Returns the `RemoteMessage` if so, otherwise `null`.
 *
 * Call this once during app initialisation to handle deep links from a
 * cold-start notification tap.
 *
 * @returns {Promise<import('@react-native-firebase/messaging').FirebaseMessagingTypes.RemoteMessage | null>}
 */
export async function getInitialNotification() {
  return messaging().getInitialNotification();
}

/**
 * Set a background message handler. This MUST be called outside of your
 * React component tree (e.g. in `index.js`) because it runs in a headless
 * JS task when the app is killed or backgrounded.
 *
 * @param {(message: import('@react-native-firebase/messaging').FirebaseMessagingTypes.RemoteMessage) => Promise<void>} handler
 * @returns {void}
 */
export function setBackgroundMessageHandler(handler) {
  messaging().setBackgroundMessageHandler(handler);
}

// =========================================================================
//  TOPIC SUBSCRIPTIONS
// =========================================================================

/**
 * Subscribe the device to an FCM topic.
 *
 * @param {string} topic
 * @returns {Promise<void>}
 */
export async function subscribeToTopic(topic) {
  await messaging().subscribeToTopic(topic);
}

/**
 * Unsubscribe the device from an FCM topic.
 *
 * @param {string} topic
 * @returns {Promise<void>}
 */
export async function unsubscribeFromTopic(topic) {
  await messaging().unsubscribeFromTopic(topic);
}

/**
 * Subscribe to all default topics for a new user.
 * Call this after sign-up or first permission grant.
 *
 * @param {string} [coupleId] - If provided, also subscribes to the couple topic.
 * @returns {Promise<void>}
 */
export async function subscribeToDefaultTopics(coupleId) {
  const topics = [
    TOPICS.ANNOUNCEMENTS,
    TOPICS.DAILY_PROMPTS,
    TOPICS.COMMUNITY_HIGHLIGHTS,
  ];

  if (coupleId) {
    topics.push(TOPICS.couple(coupleId));
  }

  await Promise.all(topics.map((t) => subscribeToTopic(t)));
}

/**
 * Unsubscribe from all topics (e.g. on sign-out or account deletion).
 *
 * @param {string} [coupleId]
 * @returns {Promise<void>}
 */
export async function unsubscribeFromAllTopics(coupleId) {
  const topics = [
    TOPICS.ANNOUNCEMENTS,
    TOPICS.DAILY_PROMPTS,
    TOPICS.COMMUNITY_HIGHLIGHTS,
  ];

  if (coupleId) {
    topics.push(TOPICS.couple(coupleId));
  }

  await Promise.all(topics.map((t) => unsubscribeFromTopic(t)));
}

/**
 * Subscribe to a couple-specific topic (partner activity, drawing invites, etc.).
 *
 * @param {string} coupleId
 * @returns {Promise<void>}
 */
export async function subscribeToCoupleTopic(coupleId) {
  await subscribeToTopic(TOPICS.couple(coupleId));
}

/**
 * Unsubscribe from a couple-specific topic.
 *
 * @param {string} coupleId
 * @returns {Promise<void>}
 */
export async function unsubscribeFromCoupleTopic(coupleId) {
  await unsubscribeFromTopic(TOPICS.couple(coupleId));
}

// =========================================================================
//  NOTIFICATION DATA PARSING
// =========================================================================

/**
 * Extract the custom data payload from a `RemoteMessage` and normalise it
 * into a predictable shape for navigation / state updates.
 *
 * @param {import('@react-native-firebase/messaging').FirebaseMessagingTypes.RemoteMessage} message
 * @returns {{ type: string, payload: Object, notification: { title: string, body: string } | null }}
 */
export function parseNotification(message) {
  const data = message.data || {};
  const notification = message.notification
    ? { title: message.notification.title || '', body: message.notification.body || '' }
    : null;

  return {
    type: data.type || 'unknown',
    payload: data,
    notification,
  };
}

/**
 * Determine the deep-link screen from a parsed notification payload.
 * Returns a navigation route name and params object.
 *
 * @param {{ type: string, payload: Object }} parsed
 * @returns {{ screen: string, params: Object }}
 */
export function getNavigationTarget(parsed) {
  switch (parsed.type) {
    case 'drawing_invite':
      return {
        screen: 'DrawingCanvas',
        params: {
          coupleId: parsed.payload.coupleId,
          drawingId: parsed.payload.drawingId,
        },
      };

    case 'drawing_revealed':
      return {
        screen: 'DrawingReveal',
        params: {
          drawingId: parsed.payload.drawingId,
        },
      };

    case 'wallpaper_updated':
      return {
        screen: 'WallpaperPreview',
        params: {
          wallpaperId: parsed.payload.wallpaperId,
        },
      };

    case 'daily_prompt':
      return {
        screen: 'DailyPrompt',
        params: {
          date: parsed.payload.date,
        },
      };

    case 'partner_online':
      return {
        screen: 'Home',
        params: {},
      };

    case 'gallery_liked':
      return {
        screen: 'GalleryDetail',
        params: {
          galleryItemId: parsed.payload.galleryItemId,
        },
      };

    case 'pair_request':
      return {
        screen: 'PairRequest',
        params: {
          fromUserId: parsed.payload.fromUserId,
          pairCode: parsed.payload.pairCode,
        },
      };

    default:
      return { screen: 'Home', params: {} };
  }
}

// =========================================================================
//  BADGE MANAGEMENT (iOS)
// =========================================================================

/**
 * Set the application badge count on iOS.
 * No-op on Android.
 *
 * @param {number} count
 * @returns {Promise<void>}
 */
export async function setBadgeCount(count) {
  if (Platform.OS === 'ios') {
    await messaging().setAPNSToken; // noop guard
    // Use the native module directly.
    try {
      // @react-native-firebase/messaging does not expose setBadge directly;
      // use the Notification module from react-native or a dedicated library.
      // This is a placeholder for projects that use notifee or similar.
      console.log('[messagingService] setBadgeCount:', count);
    } catch (_ignored) {
      // Non-critical.
    }
  }
}

// =========================================================================
//  FOREGROUND DISPLAY OPTIONS (Android)
// =========================================================================

/**
 * Configure how notifications are displayed when the app is in the
 * foreground on Android (requires @notifee/react-native or a channel setup).
 *
 * With @react-native-firebase/messaging alone, foreground notifications
 * on Android are **not** displayed by default. You need either:
 *   - A local notification library (notifee, react-native-push-notification)
 *   - Or a custom `onMessage` handler that calls the local notification API.
 *
 * This helper sets the foreground notification presentation options for iOS.
 *
 * @returns {Promise<void>}
 */
export async function configureForegroundPresentation() {
  // iOS: show alert, badge, and sound even when in foreground.
  if (Platform.OS === 'ios') {
    await messaging().setForegroundNotificationPresentationOptions({
      alert: true,
      badge: true,
      sound: true,
    });
  }
}

// =========================================================================
//  FULL INITIALISATION HELPER
// =========================================================================

/**
 * One-call initialisation to be invoked early in the app lifecycle
 * (e.g. inside a useEffect in your root component).
 *
 * 1. Requests permission.
 * 2. Configures foreground presentation (iOS).
 * 3. Gets the FCM token.
 * 4. Sets up the onTokenRefresh listener.
 * 5. Subscribes to default topics.
 *
 * @param {{ onToken: (token: string) => void,
 *           onForeground: (message: Object) => void,
 *           onNotificationTap: (message: Object) => void,
 *           coupleId?: string }} callbacks
 * @returns {Promise<{ token: string, permissionStatus: string, unsubscribers: (() => void)[] }>}
 */
export async function initializeMessaging(callbacks) {
  const unsubscribers = [];

  // 1. Request permission.
  const { status } = await requestPermission();

  if (status !== 'granted') {
    return { token: null, permissionStatus: status, unsubscribers };
  }

  // 2. iOS foreground presentation.
  await configureForegroundPresentation();

  // 3. Get FCM token.
  const token = await getToken();
  if (callbacks.onToken) {
    callbacks.onToken(token);
  }

  // 4. Token refresh listener.
  const unsubRefresh = onTokenRefresh((newToken) => {
    if (callbacks.onToken) {
      callbacks.onToken(newToken);
    }
  });
  unsubscribers.push(unsubRefresh);

  // 5. Foreground message handler.
  if (callbacks.onForeground) {
    const unsubForeground = onForegroundMessage(callbacks.onForeground);
    unsubscribers.push(unsubForeground);
  }

  // 6. Notification tap handler (app was backgrounded).
  if (callbacks.onNotificationTap) {
    const unsubOpened = onNotificationOpened(callbacks.onNotificationTap);
    unsubscribers.push(unsubOpened);
  }

  // 7. Subscribe to default topics.
  await subscribeToDefaultTopics(callbacks.coupleId).catch((err) => {
    console.warn('[messagingService] Topic subscription error:', err);
  });

  // 8. Check cold-start notification.
  const initialNotification = await getInitialNotification();
  if (initialNotification && callbacks.onNotificationTap) {
    callbacks.onNotificationTap(initialNotification);
  }

  return { token, permissionStatus: status, unsubscribers };
}
