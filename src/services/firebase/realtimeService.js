import database from '@react-native-firebase/database';
import { AppState } from 'react-native';

// ---------------------------------------------------------------------------
// Reference helpers
// ---------------------------------------------------------------------------

const db = database();

const liveCanvasRef = (coupleId) => db.ref(`liveCanvas/${coupleId}`);
const partnerCanvasRef = (coupleId, partnerId) =>
  db.ref(`liveCanvas/${coupleId}/${partnerId}`);
const wallpaperOverlayRef = (coupleId) =>
  db.ref(`wallpaperOverlay/${coupleId}`);
const presenceRef = (userId) => db.ref(`presence/${userId}`);

// =========================================================================
//  LIVE CANVAS
// =========================================================================

// -------------------------------------------------------------------------
// Strokes
// -------------------------------------------------------------------------

/**
 * Push a completed stroke to the partner's stroke list.
 *
 * @param {string} coupleId
 * @param {string} partnerId - The drawing user's own ID.
 * @param {Object} stroke - Serialised stroke data (points, color, width, etc.).
 * @returns {Promise<string>} The auto-generated key for the stroke.
 */
export async function pushStroke(coupleId, partnerId, stroke) {
  const ref = partnerCanvasRef(coupleId, partnerId).child('strokes').push();
  await ref.set({
    ...stroke,
    timestamp: database.ServerValue.TIMESTAMP,
  });
  return ref.key;
}

/**
 * Remove a specific stroke by key.
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @param {string} strokeKey
 * @returns {Promise<void>}
 */
export async function removeStroke(coupleId, partnerId, strokeKey) {
  await partnerCanvasRef(coupleId, partnerId)
    .child(`strokes/${strokeKey}`)
    .remove();
}

/**
 * Clear all strokes for a partner.
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @returns {Promise<void>}
 */
export async function clearStrokes(coupleId, partnerId) {
  await partnerCanvasRef(coupleId, partnerId).child('strokes').remove();
}

/**
 * Subscribe to stroke additions for a partner in real time.
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @param {(stroke: Object, key: string) => void} onAdd
 * @returns {() => void} Unsubscribe function.
 */
export function onStrokeAdded(coupleId, partnerId, onAdd) {
  const ref = partnerCanvasRef(coupleId, partnerId).child('strokes');
  const handler = ref.on('child_added', (snapshot) => {
    if (snapshot.exists()) {
      onAdd(snapshot.val(), snapshot.key);
    }
  });
  return () => ref.off('child_added', handler);
}

/**
 * Subscribe to stroke removals.
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @param {(key: string) => void} onRemove
 * @returns {() => void} Unsubscribe function.
 */
export function onStrokeRemoved(coupleId, partnerId, onRemove) {
  const ref = partnerCanvasRef(coupleId, partnerId).child('strokes');
  const handler = ref.on('child_removed', (snapshot) => {
    onRemove(snapshot.key);
  });
  return () => ref.off('child_removed', handler);
}

/**
 * Get all existing strokes for a partner (one-time read).
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @returns {Promise<Object[]>}
 */
export async function getStrokes(coupleId, partnerId) {
  const snap = await partnerCanvasRef(coupleId, partnerId)
    .child('strokes')
    .once('value');
  if (!snap.exists()) return [];
  const val = snap.val();
  return Object.entries(val).map(([key, data]) => ({ key, ...data }));
}

// -------------------------------------------------------------------------
// Current Stroke (live drawing indicator)
// -------------------------------------------------------------------------

/**
 * Set the in-progress stroke data (updated frequently while drawing).
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @param {Object|null} currentStroke - Partial stroke or null when done.
 * @returns {Promise<void>}
 */
export async function setCurrentStroke(coupleId, partnerId, currentStroke) {
  await partnerCanvasRef(coupleId, partnerId)
    .child('currentStroke')
    .set(currentStroke);
}

/**
 * Subscribe to the partner's in-progress stroke.
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @param {(currentStroke: Object|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onCurrentStroke(coupleId, partnerId, callback) {
  const ref = partnerCanvasRef(coupleId, partnerId).child('currentStroke');
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
  return () => ref.off('value', handler);
}

// -------------------------------------------------------------------------
// isDrawing flag
// -------------------------------------------------------------------------

/**
 * Set whether the user is currently drawing.
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @param {boolean} isDrawing
 * @returns {Promise<void>}
 */
export async function setIsDrawing(coupleId, partnerId, isDrawing) {
  await partnerCanvasRef(coupleId, partnerId)
    .child('isDrawing')
    .set(isDrawing);
}

/**
 * Subscribe to the partner's isDrawing flag.
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @param {(isDrawing: boolean) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onIsDrawing(coupleId, partnerId, callback) {
  const ref = partnerCanvasRef(coupleId, partnerId).child('isDrawing');
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : false);
  });
  return () => ref.off('value', handler);
}

// -------------------------------------------------------------------------
// Canvas State & Mode (shared between both partners)
// -------------------------------------------------------------------------

/**
 * Set shared canvas state (e.g. background color, image, dimensions).
 *
 * @param {string} coupleId
 * @param {Object} canvasState
 * @returns {Promise<void>}
 */
export async function setCanvasState(coupleId, canvasState) {
  await liveCanvasRef(coupleId).child('canvasState').set({
    ...canvasState,
    updatedAt: database.ServerValue.TIMESTAMP,
  });
}

/**
 * Subscribe to the shared canvas state.
 *
 * @param {string} coupleId
 * @param {(state: Object|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onCanvasState(coupleId, callback) {
  const ref = liveCanvasRef(coupleId).child('canvasState');
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
  return () => ref.off('value', handler);
}

/**
 * Set the canvas drawing mode (e.g. 'split', 'collaborative', 'solo').
 *
 * @param {string} coupleId
 * @param {string} mode
 * @returns {Promise<void>}
 */
export async function setCanvasMode(coupleId, mode) {
  await liveCanvasRef(coupleId).child('mode').set(mode);
}

/**
 * Subscribe to the canvas drawing mode.
 *
 * @param {string} coupleId
 * @param {(mode: string|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onCanvasMode(coupleId, callback) {
  const ref = liveCanvasRef(coupleId).child('mode');
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
  return () => ref.off('value', handler);
}

// -------------------------------------------------------------------------
// Full canvas reset
// -------------------------------------------------------------------------

/**
 * Remove the entire liveCanvas node for a couple (e.g. when a session ends).
 *
 * @param {string} coupleId
 * @returns {Promise<void>}
 */
export async function clearLiveCanvas(coupleId) {
  await liveCanvasRef(coupleId).remove();
}

/**
 * Subscribe to ALL changes under a couple's liveCanvas node.
 * Useful for debugging or full-state syncing.
 *
 * @param {string} coupleId
 * @param {(data: Object|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onLiveCanvas(coupleId, callback) {
  const ref = liveCanvasRef(coupleId);
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
  return () => ref.off('value', handler);
}

// =========================================================================
//  WALLPAPER OVERLAY
// =========================================================================

/**
 * Set the active wallpaper for overlay drawing.
 *
 * @param {string} coupleId
 * @param {string} wallpaperId
 * @returns {Promise<void>}
 */
export async function setActiveWallpaper(coupleId, wallpaperId) {
  await wallpaperOverlayRef(coupleId).child('activeWallpaperId').set(wallpaperId);
}

/**
 * Get the currently active wallpaper ID.
 *
 * @param {string} coupleId
 * @returns {Promise<string|null>}
 */
export async function getActiveWallpaper(coupleId) {
  const snap = await wallpaperOverlayRef(coupleId)
    .child('activeWallpaperId')
    .once('value');
  return snap.exists() ? snap.val() : null;
}

/**
 * Subscribe to the active wallpaper ID.
 *
 * @param {string} coupleId
 * @param {(wallpaperId: string|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onActiveWallpaper(coupleId, callback) {
  const ref = wallpaperOverlayRef(coupleId).child('activeWallpaperId');
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
  return () => ref.off('value', handler);
}

/**
 * Push an overlay stroke on the wallpaper.
 *
 * @param {string} coupleId
 * @param {Object} stroke
 * @returns {Promise<string>} Key of the new overlay stroke.
 */
export async function pushOverlayStroke(coupleId, stroke) {
  const ref = wallpaperOverlayRef(coupleId).child('overlayStrokes').push();
  await ref.set({
    ...stroke,
    timestamp: database.ServerValue.TIMESTAMP,
  });
  // Update lastUpdated.
  await wallpaperOverlayRef(coupleId)
    .child('lastUpdated')
    .set(database.ServerValue.TIMESTAMP);
  return ref.key;
}

/**
 * Remove an overlay stroke by key.
 *
 * @param {string} coupleId
 * @param {string} strokeKey
 * @returns {Promise<void>}
 */
export async function removeOverlayStroke(coupleId, strokeKey) {
  await wallpaperOverlayRef(coupleId)
    .child(`overlayStrokes/${strokeKey}`)
    .remove();
  await wallpaperOverlayRef(coupleId)
    .child('lastUpdated')
    .set(database.ServerValue.TIMESTAMP);
}

/**
 * Clear all overlay strokes.
 *
 * @param {string} coupleId
 * @returns {Promise<void>}
 */
export async function clearOverlayStrokes(coupleId) {
  await wallpaperOverlayRef(coupleId).child('overlayStrokes').remove();
  await wallpaperOverlayRef(coupleId)
    .child('lastUpdated')
    .set(database.ServerValue.TIMESTAMP);
}

/**
 * Get all overlay strokes (one-time read).
 *
 * @param {string} coupleId
 * @returns {Promise<Object[]>}
 */
export async function getOverlayStrokes(coupleId) {
  const snap = await wallpaperOverlayRef(coupleId)
    .child('overlayStrokes')
    .once('value');
  if (!snap.exists()) return [];
  const val = snap.val();
  return Object.entries(val).map(([key, data]) => ({ key, ...data }));
}

/**
 * Subscribe to overlay stroke additions.
 *
 * @param {string} coupleId
 * @param {(stroke: Object, key: string) => void} onAdd
 * @returns {() => void} Unsubscribe function.
 */
export function onOverlayStrokeAdded(coupleId, onAdd) {
  const ref = wallpaperOverlayRef(coupleId).child('overlayStrokes');
  const handler = ref.on('child_added', (snapshot) => {
    if (snapshot.exists()) {
      onAdd(snapshot.val(), snapshot.key);
    }
  });
  return () => ref.off('child_added', handler);
}

/**
 * Subscribe to overlay stroke removals.
 *
 * @param {string} coupleId
 * @param {(key: string) => void} onRemove
 * @returns {() => void} Unsubscribe function.
 */
export function onOverlayStrokeRemoved(coupleId, onRemove) {
  const ref = wallpaperOverlayRef(coupleId).child('overlayStrokes');
  const handler = ref.on('child_removed', (snapshot) => {
    onRemove(snapshot.key);
  });
  return () => ref.off('child_removed', handler);
}

/**
 * Subscribe to the lastUpdated timestamp on the overlay.
 *
 * @param {string} coupleId
 * @param {(timestamp: number|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onOverlayLastUpdated(coupleId, callback) {
  const ref = wallpaperOverlayRef(coupleId).child('lastUpdated');
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
  return () => ref.off('value', handler);
}

/**
 * Subscribe to the entire wallpaper overlay node.
 *
 * @param {string} coupleId
 * @param {(data: Object|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onWallpaperOverlay(coupleId, callback) {
  const ref = wallpaperOverlayRef(coupleId);
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
  return () => ref.off('value', handler);
}

// =========================================================================
//  PRESENCE
// =========================================================================

/**
 * Set up presence tracking for a user. This uses Firebase Realtime
 * Database's `onDisconnect` to automatically mark the user as offline
 * when the connection is lost.
 *
 * Also listens to React Native `AppState` so that backgrounding the
 * app updates the lastSeen timestamp.
 *
 * @param {string} userId
 * @param {string} [currentScreen='home']
 * @returns {{ cleanup: () => void }} Object with a cleanup function to call on unmount.
 */
export function setupPresence(userId, currentScreen = 'home') {
  const userPresenceRef = presenceRef(userId);

  // When connected, write online = true and schedule onDisconnect.
  const connectedRef = db.ref('.info/connected');

  const onConnectedChange = connectedRef.on('value', async (snapshot) => {
    if (snapshot.val() === true) {
      // Schedule cleanup for when the connection drops.
      await userPresenceRef.onDisconnect().set({
        online: false,
        lastSeen: database.ServerValue.TIMESTAMP,
        currentScreen: null,
      });

      // Set ourselves as online.
      await userPresenceRef.set({
        online: true,
        lastSeen: database.ServerValue.TIMESTAMP,
        currentScreen,
      });
    }
  });

  // AppState listener (handles app backgrounding / foregrounding).
  const appStateHandler = AppState.addEventListener('change', async (nextState) => {
    if (nextState === 'active') {
      await userPresenceRef.update({
        online: true,
        lastSeen: database.ServerValue.TIMESTAMP,
      });
    } else {
      // 'background' or 'inactive'
      await userPresenceRef.update({
        online: false,
        lastSeen: database.ServerValue.TIMESTAMP,
      });
    }
  });

  const cleanup = () => {
    connectedRef.off('value', onConnectedChange);
    appStateHandler.remove();

    // Best-effort: mark offline immediately.
    userPresenceRef.set({
      online: false,
      lastSeen: database.ServerValue.TIMESTAMP,
      currentScreen: null,
    });
  };

  return { cleanup };
}

/**
 * Manually set the user's online status.
 *
 * @param {string} userId
 * @param {boolean} online
 * @returns {Promise<void>}
 */
export async function setOnlineStatus(userId, online) {
  await presenceRef(userId).update({
    online,
    lastSeen: database.ServerValue.TIMESTAMP,
  });
}

/**
 * Update the user's current screen.
 *
 * @param {string} userId
 * @param {string} screenName
 * @returns {Promise<void>}
 */
export async function setCurrentScreen(userId, screenName) {
  await presenceRef(userId).update({
    currentScreen: screenName,
    lastSeen: database.ServerValue.TIMESTAMP,
  });
}

/**
 * Read a user's presence (one-time).
 *
 * @param {string} userId
 * @returns {Promise<{ online: boolean, lastSeen: number|null, currentScreen: string|null }>}
 */
export async function getPresence(userId) {
  const snap = await presenceRef(userId).once('value');
  if (!snap.exists()) {
    return { online: false, lastSeen: null, currentScreen: null };
  }
  return snap.val();
}

/**
 * Subscribe to a user's presence in real time.
 *
 * @param {string} userId
 * @param {(presence: { online: boolean, lastSeen: number|null, currentScreen: string|null }) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onPresence(userId, callback) {
  const ref = presenceRef(userId);
  const handler = ref.on('value', (snapshot) => {
    if (!snapshot.exists()) {
      callback({ online: false, lastSeen: null, currentScreen: null });
      return;
    }
    callback(snapshot.val());
  });
  return () => ref.off('value', handler);
}

/**
 * Subscribe to the `.info/connected` node to know if the client has
 * an active connection to the Realtime Database server.
 *
 * @param {(connected: boolean) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onConnectionState(callback) {
  const ref = db.ref('.info/connected');
  const handler = ref.on('value', (snapshot) => {
    callback(snapshot.val() === true);
  });
  return () => ref.off('value', handler);
}

// =========================================================================
//  UTILITY
// =========================================================================

/**
 * Returns the Firebase Realtime Database server timestamp sentinel.
 */
export function serverTimestamp() {
  return database.ServerValue.TIMESTAMP;
}

/**
 * Enable or disable offline persistence (disk caching) for the
 * Realtime Database.
 *
 * @param {boolean} enabled
 * @returns {Promise<void>}
 */
export async function setPersistenceEnabled(enabled) {
  await db.setPersistenceEnabled(enabled);
}

/**
 * Manually keep a specific Realtime Database path synchronised
 * even when there are no active listeners.
 *
 * @param {string} path
 * @returns {void}
 */
export function keepSynced(path) {
  db.ref(path).keepSynced(true);
}

/**
 * Stop keeping a path synchronised.
 *
 * @param {string} path
 * @returns {void}
 */
export function stopKeepSynced(path) {
  db.ref(path).keepSynced(false);
}

/**
 * Atomically write to multiple RTDB paths at once.
 *
 * @param {Object} updates - An object mapping paths to values.
 * @returns {Promise<void>}
 */
export async function multiPathUpdate(updates) {
  await db.ref().update(updates);
}
