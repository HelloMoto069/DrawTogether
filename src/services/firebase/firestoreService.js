import firestore from '@react-native-firebase/firestore';

// ---------------------------------------------------------------------------
// Collection references (convenience)
// ---------------------------------------------------------------------------

const db = firestore();
const usersRef = () => db.collection('users');
const couplesRef = () => db.collection('couples');
const drawingsRef = () => db.collection('drawings');
const wallpapersRef = () => db.collection('wallpapers');
const dailyPromptsRef = () => db.collection('dailyPrompts');
const galleryRef = () => db.collection('gallery');

// =========================================================================
//  USERS
// =========================================================================

/**
 * Create or overwrite a user document.
 *
 * @param {string} userId
 * @param {{ displayName: string, avatar?: string|null, partnerId?: string|null,
 *   coupleId?: string|null, pairCode?: string|null, fcmToken?: string|null,
 *   currentWallpaper?: string|null }} data
 * @returns {Promise<void>}
 */
export async function createUser(userId, data) {
  await usersRef().doc(userId).set({
    displayName: data.displayName || '',
    avatar: data.avatar || null,
    partnerId: data.partnerId || null,
    coupleId: data.coupleId || null,
    pairCode: data.pairCode || null,
    fcmToken: data.fcmToken || null,
    currentWallpaper: data.currentWallpaper || null,
    createdAt: firestore.FieldValue.serverTimestamp(),
    lastActive: firestore.FieldValue.serverTimestamp(),
  });
}

/**
 * Get a user document by ID.
 *
 * @param {string} userId
 * @returns {Promise<Object|null>} The user data or null if not found.
 */
export async function getUser(userId) {
  const snap = await usersRef().doc(userId).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Update specific fields on a user document.
 *
 * @param {string} userId
 * @param {Object} fields - An object of field-value pairs to merge.
 * @returns {Promise<void>}
 */
export async function updateUser(userId, fields) {
  await usersRef().doc(userId).update({
    ...fields,
    lastActive: firestore.FieldValue.serverTimestamp(),
  });
}

/**
 * Delete a user document.
 *
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function deleteUser(userId) {
  await usersRef().doc(userId).delete();
}

/**
 * Subscribe to real-time changes on a user document.
 *
 * @param {string} userId
 * @param {(user: Object|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onUserSnapshot(userId, callback) {
  return usersRef().doc(userId).onSnapshot(
    (snap) => {
      if (!snap.exists) {
        callback(null);
        return;
      }
      callback({ id: snap.id, ...snap.data() });
    },
    (error) => {
      console.error('[firestoreService] onUserSnapshot error:', error);
      callback(null);
    },
  );
}

/**
 * Find a user by their unique pair code.
 *
 * @param {string} pairCode
 * @returns {Promise<Object|null>}
 */
export async function getUserByPairCode(pairCode) {
  const snap = await usersRef()
    .where('pairCode', '==', pairCode)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { id: doc.id, ...doc.data() };
}

/**
 * Update the user's FCM token.
 *
 * @param {string} userId
 * @param {string} fcmToken
 * @returns {Promise<void>}
 */
export async function updateFcmToken(userId, fcmToken) {
  await usersRef().doc(userId).update({ fcmToken });
}

/**
 * Mark a user's last active timestamp.
 *
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function touchLastActive(userId) {
  await usersRef().doc(userId).update({
    lastActive: firestore.FieldValue.serverTimestamp(),
  });
}

// =========================================================================
//  COUPLES
// =========================================================================

/**
 * Create a new couple document and update both users atomically.
 *
 * @param {string} partner1Id
 * @param {string} partner2Id
 * @param {string} [coupleNickname='']
 * @returns {Promise<string>} The new couple document ID.
 */
export async function createCouple(partner1Id, partner2Id, coupleNickname = '') {
  const coupleRef = couplesRef().doc(); // auto-ID
  const coupleId = coupleRef.id;

  const batch = db.batch();

  batch.set(coupleRef, {
    partner1Id,
    partner2Id,
    coupleNickname,
    streak: 0,
    totalDrawings: 0,
    totalWallpapers: 0,
    createdAt: firestore.FieldValue.serverTimestamp(),
    lastPlayedAt: null,
  });

  batch.update(usersRef().doc(partner1Id), {
    partnerId: partner2Id,
    coupleId,
    lastActive: firestore.FieldValue.serverTimestamp(),
  });

  batch.update(usersRef().doc(partner2Id), {
    partnerId: partner1Id,
    coupleId,
    lastActive: firestore.FieldValue.serverTimestamp(),
  });

  await batch.commit();
  return coupleId;
}

/**
 * Get a couple document by ID.
 *
 * @param {string} coupleId
 * @returns {Promise<Object|null>}
 */
export async function getCouple(coupleId) {
  const snap = await couplesRef().doc(coupleId).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Update specific fields on a couple document.
 *
 * @param {string} coupleId
 * @param {Object} fields
 * @returns {Promise<void>}
 */
export async function updateCouple(coupleId, fields) {
  await couplesRef().doc(coupleId).update(fields);
}

/**
 * Subscribe to real-time changes on a couple document.
 *
 * @param {string} coupleId
 * @param {(couple: Object|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onCoupleSnapshot(coupleId, callback) {
  return couplesRef().doc(coupleId).onSnapshot(
    (snap) => {
      if (!snap.exists) {
        callback(null);
        return;
      }
      callback({ id: snap.id, ...snap.data() });
    },
    (error) => {
      console.error('[firestoreService] onCoupleSnapshot error:', error);
      callback(null);
    },
  );
}

/**
 * Increment the drawing/wallpaper counters and update the streak.
 *
 * @param {string} coupleId
 * @param {'drawing'|'wallpaper'} type
 * @returns {Promise<void>}
 */
export async function incrementCoupleCounter(coupleId, type) {
  const field =
    type === 'wallpaper' ? 'totalWallpapers' : 'totalDrawings';

  await couplesRef().doc(coupleId).update({
    [field]: firestore.FieldValue.increment(1),
    lastPlayedAt: firestore.FieldValue.serverTimestamp(),
  });
}

/**
 * Update the couple's streak.
 *
 * @param {string} coupleId
 * @param {number} streak
 * @returns {Promise<void>}
 */
export async function updateStreak(coupleId, streak) {
  await couplesRef().doc(coupleId).update({ streak });
}

/**
 * Delete a couple and clear references from both users atomically.
 *
 * @param {string} coupleId
 * @param {string} partner1Id
 * @param {string} partner2Id
 * @returns {Promise<void>}
 */
export async function deleteCouple(coupleId, partner1Id, partner2Id) {
  const batch = db.batch();

  batch.delete(couplesRef().doc(coupleId));

  batch.update(usersRef().doc(partner1Id), {
    partnerId: null,
    coupleId: null,
  });
  batch.update(usersRef().doc(partner2Id), {
    partnerId: null,
    coupleId: null,
  });

  await batch.commit();
}

// =========================================================================
//  DRAWINGS
// =========================================================================

/**
 * Create a new drawing document.
 *
 * @param {Object} data
 * @param {string} data.coupleId
 * @param {string} data.type - e.g. 'split', 'collaborative', 'solo'
 * @param {string} [data.prompt]
 * @param {number} data.canvasWidth
 * @param {number} data.canvasHeight
 * @param {string} [data.imageUrl]
 * @param {string} [data.partner1ImageUrl]
 * @param {string} [data.partner2ImageUrl]
 * @param {boolean} [data.isRevealed=false]
 * @param {number} [data.likes=0]
 * @param {boolean} [data.isPublic=false]
 * @param {string[]} [data.tags=[]]
 * @returns {Promise<string>} The new drawing document ID.
 */
export async function createDrawing(data) {
  const docRef = await drawingsRef().add({
    coupleId: data.coupleId,
    type: data.type || 'split',
    prompt: data.prompt || null,
    canvasWidth: data.canvasWidth || 0,
    canvasHeight: data.canvasHeight || 0,
    imageUrl: data.imageUrl || null,
    partner1ImageUrl: data.partner1ImageUrl || null,
    partner2ImageUrl: data.partner2ImageUrl || null,
    isRevealed: data.isRevealed ?? false,
    likes: data.likes ?? 0,
    isPublic: data.isPublic ?? false,
    createdAt: firestore.FieldValue.serverTimestamp(),
    tags: data.tags || [],
  });

  // Increment the couple's drawing counter.
  if (data.coupleId) {
    await incrementCoupleCounter(data.coupleId, 'drawing');
  }

  return docRef.id;
}

/**
 * Get a drawing document by ID.
 *
 * @param {string} drawingId
 * @returns {Promise<Object|null>}
 */
export async function getDrawing(drawingId) {
  const snap = await drawingsRef().doc(drawingId).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Update specific fields on a drawing document.
 *
 * @param {string} drawingId
 * @param {Object} fields
 * @returns {Promise<void>}
 */
export async function updateDrawing(drawingId, fields) {
  await drawingsRef().doc(drawingId).update(fields);
}

/**
 * Delete a drawing document.
 *
 * @param {string} drawingId
 * @returns {Promise<void>}
 */
export async function deleteDrawing(drawingId) {
  await drawingsRef().doc(drawingId).delete();
}

/**
 * Reveal a drawing (mark it as revealed).
 *
 * @param {string} drawingId
 * @returns {Promise<void>}
 */
export async function revealDrawing(drawingId) {
  await drawingsRef().doc(drawingId).update({ isRevealed: true });
}

/**
 * Increment the like counter on a drawing.
 *
 * @param {string} drawingId
 * @param {number} [amount=1]
 * @returns {Promise<void>}
 */
export async function likeDrawing(drawingId, amount = 1) {
  await drawingsRef()
    .doc(drawingId)
    .update({ likes: firestore.FieldValue.increment(amount) });
}

/**
 * Query drawings belonging to a couple, ordered by creation date (desc).
 *
 * @param {string} coupleId
 * @param {{ limit?: number, startAfterDoc?: Object }} [options]
 * @returns {Promise<Object[]>}
 */
export async function getDrawingsByCouple(coupleId, options = {}) {
  let query = drawingsRef()
    .where('coupleId', '==', coupleId)
    .orderBy('createdAt', 'desc');

  if (options.startAfterDoc) {
    query = query.startAfter(options.startAfterDoc);
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }

  const snap = await query.get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

/**
 * Subscribe to real-time drawing list for a couple.
 *
 * @param {string} coupleId
 * @param {(drawings: Object[]) => void} callback
 * @param {number} [limit=20]
 * @returns {() => void} Unsubscribe function.
 */
export function onDrawingsSnapshot(coupleId, callback, limit = 20) {
  return drawingsRef()
    .where('coupleId', '==', coupleId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .onSnapshot(
      (snap) => {
        const drawings = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        callback(drawings);
      },
      (error) => {
        console.error('[firestoreService] onDrawingsSnapshot error:', error);
        callback([]);
      },
    );
}

/**
 * Query public drawings across all couples (for a community feed).
 *
 * @param {{ limit?: number, startAfterDoc?: Object }} [options]
 * @returns {Promise<Object[]>}
 */
export async function getPublicDrawings(options = {}) {
  let query = drawingsRef()
    .where('isPublic', '==', true)
    .orderBy('createdAt', 'desc');

  if (options.startAfterDoc) {
    query = query.startAfter(options.startAfterDoc);
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }

  const snap = await query.get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// =========================================================================
//  WALLPAPERS
// =========================================================================

/**
 * Create a new wallpaper document.
 *
 * @param {Object} data
 * @param {string} data.coupleId
 * @param {string} data.createdBy - userId of the creator
 * @param {string} data.imageUrl
 * @param {string[]} [data.appliedTo=[]] - deviceIds or userIds the wallpaper is applied to
 * @param {boolean} [data.isActive=true]
 * @param {Object[]} [data.overlayDrawings=[]]
 * @returns {Promise<string>} The new wallpaper document ID.
 */
export async function createWallpaper(data) {
  const docRef = await wallpapersRef().add({
    coupleId: data.coupleId,
    createdBy: data.createdBy,
    imageUrl: data.imageUrl,
    appliedTo: data.appliedTo || [],
    isActive: data.isActive ?? true,
    overlayDrawings: data.overlayDrawings || [],
    createdAt: firestore.FieldValue.serverTimestamp(),
    lastOverlayAt: null,
  });

  if (data.coupleId) {
    await incrementCoupleCounter(data.coupleId, 'wallpaper');
  }

  return docRef.id;
}

/**
 * Get a wallpaper document by ID.
 *
 * @param {string} wallpaperId
 * @returns {Promise<Object|null>}
 */
export async function getWallpaper(wallpaperId) {
  const snap = await wallpapersRef().doc(wallpaperId).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Update specific fields on a wallpaper document.
 *
 * @param {string} wallpaperId
 * @param {Object} fields
 * @returns {Promise<void>}
 */
export async function updateWallpaper(wallpaperId, fields) {
  await wallpapersRef().doc(wallpaperId).update(fields);
}

/**
 * Delete a wallpaper document.
 *
 * @param {string} wallpaperId
 * @returns {Promise<void>}
 */
export async function deleteWallpaper(wallpaperId) {
  await wallpapersRef().doc(wallpaperId).delete();
}

/**
 * Add an overlay drawing reference to a wallpaper.
 *
 * @param {string} wallpaperId
 * @param {Object} overlayEntry - e.g. { drawingId, imageUrl, position, addedAt }
 * @returns {Promise<void>}
 */
export async function addOverlayToWallpaper(wallpaperId, overlayEntry) {
  await wallpapersRef().doc(wallpaperId).update({
    overlayDrawings: firestore.FieldValue.arrayUnion(overlayEntry),
    lastOverlayAt: firestore.FieldValue.serverTimestamp(),
  });
}

/**
 * Remove an overlay drawing reference from a wallpaper.
 *
 * @param {string} wallpaperId
 * @param {Object} overlayEntry
 * @returns {Promise<void>}
 */
export async function removeOverlayFromWallpaper(wallpaperId, overlayEntry) {
  await wallpapersRef().doc(wallpaperId).update({
    overlayDrawings: firestore.FieldValue.arrayRemove(overlayEntry),
    lastOverlayAt: firestore.FieldValue.serverTimestamp(),
  });
}

/**
 * Query wallpapers for a couple.
 *
 * @param {string} coupleId
 * @param {{ limit?: number, activeOnly?: boolean }} [options]
 * @returns {Promise<Object[]>}
 */
export async function getWallpapersByCouple(coupleId, options = {}) {
  let query = wallpapersRef()
    .where('coupleId', '==', coupleId)
    .orderBy('createdAt', 'desc');

  if (options.activeOnly) {
    query = query.where('isActive', '==', true);
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }

  const snap = await query.get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

/**
 * Subscribe to wallpapers for a couple in real time.
 *
 * @param {string} coupleId
 * @param {(wallpapers: Object[]) => void} callback
 * @param {number} [limit=10]
 * @returns {() => void} Unsubscribe function.
 */
export function onWallpapersSnapshot(coupleId, callback, limit = 10) {
  return wallpapersRef()
    .where('coupleId', '==', coupleId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .onSnapshot(
      (snap) => {
        const wallpapers = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        callback(wallpapers);
      },
      (error) => {
        console.error('[firestoreService] onWallpapersSnapshot error:', error);
        callback([]);
      },
    );
}

// =========================================================================
//  DAILY PROMPTS
// =========================================================================

/**
 * Create or overwrite a daily prompt for a given date.
 *
 * @param {string} dateKey - Format: YYYY-MM-DD
 * @param {{ promptText: string, category?: string, difficulty?: string }} data
 * @returns {Promise<void>}
 */
export async function setDailyPrompt(dateKey, data) {
  await dailyPromptsRef().doc(dateKey).set({
    promptText: data.promptText,
    category: data.category || 'general',
    difficulty: data.difficulty || 'medium',
  });
}

/**
 * Get the daily prompt for a specific date.
 *
 * @param {string} dateKey - Format: YYYY-MM-DD
 * @returns {Promise<Object|null>}
 */
export async function getDailyPrompt(dateKey) {
  const snap = await dailyPromptsRef().doc(dateKey).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Get today's daily prompt.
 *
 * @returns {Promise<Object|null>}
 */
export async function getTodayPrompt() {
  const today = _formatDate(new Date());
  return getDailyPrompt(today);
}

/**
 * Get daily prompts within a date range.
 *
 * @param {string} startDate - YYYY-MM-DD
 * @param {string} endDate - YYYY-MM-DD
 * @returns {Promise<Object[]>}
 */
export async function getDailyPromptsRange(startDate, endDate) {
  const snap = await dailyPromptsRef()
    .where(firestore.FieldPath.documentId(), '>=', startDate)
    .where(firestore.FieldPath.documentId(), '<=', endDate)
    .orderBy(firestore.FieldPath.documentId(), 'asc')
    .get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

/**
 * Subscribe to real-time updates on a specific daily prompt.
 *
 * @param {string} dateKey
 * @param {(prompt: Object|null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onDailyPromptSnapshot(dateKey, callback) {
  return dailyPromptsRef().doc(dateKey).onSnapshot(
    (snap) => {
      if (!snap.exists) {
        callback(null);
        return;
      }
      callback({ id: snap.id, ...snap.data() });
    },
    (error) => {
      console.error('[firestoreService] onDailyPromptSnapshot error:', error);
      callback(null);
    },
  );
}

// =========================================================================
//  GALLERY
// =========================================================================

/**
 * Create a new gallery item (shared drawing).
 *
 * @param {Object} data
 * @param {string} data.coupleId
 * @param {string} data.drawingId
 * @param {string} data.imageUrl
 * @param {string} [data.caption='']
 * @param {boolean} [data.isPublic=true]
 * @param {number} [data.communityLikes=0]
 * @param {string[]} [data.tags=[]]
 * @returns {Promise<string>} The new gallery item ID.
 */
export async function createGalleryItem(data) {
  const docRef = await galleryRef().add({
    coupleId: data.coupleId,
    drawingId: data.drawingId,
    imageUrl: data.imageUrl,
    caption: data.caption || '',
    isPublic: data.isPublic ?? true,
    communityLikes: data.communityLikes ?? 0,
    sharedAt: firestore.FieldValue.serverTimestamp(),
    tags: data.tags || [],
  });
  return docRef.id;
}

/**
 * Get a gallery item by ID.
 *
 * @param {string} galleryItemId
 * @returns {Promise<Object|null>}
 */
export async function getGalleryItem(galleryItemId) {
  const snap = await galleryRef().doc(galleryItemId).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Update specific fields on a gallery item.
 *
 * @param {string} galleryItemId
 * @param {Object} fields
 * @returns {Promise<void>}
 */
export async function updateGalleryItem(galleryItemId, fields) {
  await galleryRef().doc(galleryItemId).update(fields);
}

/**
 * Delete a gallery item.
 *
 * @param {string} galleryItemId
 * @returns {Promise<void>}
 */
export async function deleteGalleryItem(galleryItemId) {
  await galleryRef().doc(galleryItemId).delete();
}

/**
 * Increment the community likes on a gallery item.
 *
 * @param {string} galleryItemId
 * @param {number} [amount=1]
 * @returns {Promise<void>}
 */
export async function likeGalleryItem(galleryItemId, amount = 1) {
  await galleryRef()
    .doc(galleryItemId)
    .update({ communityLikes: firestore.FieldValue.increment(amount) });
}

/**
 * Query gallery items for a specific couple.
 *
 * @param {string} coupleId
 * @param {{ limit?: number, startAfterDoc?: Object }} [options]
 * @returns {Promise<Object[]>}
 */
export async function getGalleryByCouple(coupleId, options = {}) {
  let query = galleryRef()
    .where('coupleId', '==', coupleId)
    .orderBy('sharedAt', 'desc');

  if (options.startAfterDoc) {
    query = query.startAfter(options.startAfterDoc);
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }

  const snap = await query.get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

/**
 * Query public gallery items across all couples (community feed).
 *
 * @param {{ limit?: number, startAfterDoc?: Object, tag?: string }} [options]
 * @returns {Promise<Object[]>}
 */
export async function getPublicGallery(options = {}) {
  let query = galleryRef()
    .where('isPublic', '==', true)
    .orderBy('sharedAt', 'desc');

  if (options.tag) {
    query = query.where('tags', 'array-contains', options.tag);
  }
  if (options.startAfterDoc) {
    query = query.startAfter(options.startAfterDoc);
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }

  const snap = await query.get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

/**
 * Subscribe to a couple's gallery in real time.
 *
 * @param {string} coupleId
 * @param {(items: Object[]) => void} callback
 * @param {number} [limit=20]
 * @returns {() => void} Unsubscribe function.
 */
export function onGallerySnapshot(coupleId, callback, limit = 20) {
  return galleryRef()
    .where('coupleId', '==', coupleId)
    .orderBy('sharedAt', 'desc')
    .limit(limit)
    .onSnapshot(
      (snap) => {
        const items = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        callback(items);
      },
      (error) => {
        console.error('[firestoreService] onGallerySnapshot error:', error);
        callback([]);
      },
    );
}

// =========================================================================
//  BATCH & TRANSACTION HELPERS
// =========================================================================

/**
 * Execute a Firestore transaction.
 *
 * @param {(transaction: import('@react-native-firebase/firestore').FirebaseFirestoreTypes.Transaction) => Promise<any>} updateFn
 * @returns {Promise<any>}
 */
export function runTransaction(updateFn) {
  return db.runTransaction(updateFn);
}

/**
 * Create a new write batch.
 *
 * @returns {import('@react-native-firebase/firestore').FirebaseFirestoreTypes.WriteBatch}
 */
export function createBatch() {
  return db.batch();
}

// =========================================================================
//  UTILITY
// =========================================================================

/**
 * Return a Firestore server timestamp sentinel.
 */
export function serverTimestamp() {
  return firestore.FieldValue.serverTimestamp();
}

/**
 * Return a Firestore increment sentinel.
 *
 * @param {number} n
 */
export function increment(n = 1) {
  return firestore.FieldValue.increment(n);
}

/**
 * Return a Firestore arrayUnion sentinel.
 *
 * @param {...any} elements
 */
export function arrayUnion(...elements) {
  return firestore.FieldValue.arrayUnion(...elements);
}

/**
 * Return a Firestore arrayRemove sentinel.
 *
 * @param {...any} elements
 */
export function arrayRemove(...elements) {
  return firestore.FieldValue.arrayRemove(...elements);
}

/**
 * Format a Date object as YYYY-MM-DD.
 *
 * @param {Date} date
 * @returns {string}
 */
function _formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
