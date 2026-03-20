import storage from '@react-native-firebase/storage';
import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Storage path conventions
// ---------------------------------------------------------------------------

const PATHS = {
  drawings: (coupleId, filename) =>
    `drawings/${coupleId}/${filename}`,
  drawingPartner: (coupleId, partnerId, filename) =>
    `drawings/${coupleId}/${partnerId}/${filename}`,
  wallpapers: (coupleId, filename) =>
    `wallpapers/${coupleId}/${filename}`,
  avatars: (userId, filename) =>
    `avatars/${userId}/${filename}`,
  gallery: (coupleId, filename) =>
    `gallery/${coupleId}/${filename}`,
};

// =========================================================================
//  CORE UPLOAD / DOWNLOAD HELPERS
// =========================================================================

/**
 * Upload a file from a local URI to Firebase Storage.
 *
 * @param {string} storagePath - Full path in the Storage bucket.
 * @param {string} localUri - Local file URI (file://, content://, or absolute path).
 * @param {{ contentType?: string, customMetadata?: Object,
 *           onProgress?: (progress: number) => void }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string, metadata: Object }>}
 */
export async function uploadFile(storagePath, localUri, options = {}) {
  const ref = storage().ref(storagePath);

  // Normalise URI for Android.
  const uri = _normalizeUri(localUri);

  const metadata = {};
  if (options.contentType) {
    metadata.contentType = options.contentType;
  }
  if (options.customMetadata) {
    metadata.customMetadata = options.customMetadata;
  }

  const task = ref.putFile(uri, Object.keys(metadata).length ? metadata : undefined);

  // Optional progress callback.
  if (typeof options.onProgress === 'function') {
    task.on('state_changed', (snapshot) => {
      const progress = snapshot.bytesTransferred / snapshot.totalBytes;
      options.onProgress(progress);
    });
  }

  await task;

  const downloadUrl = await ref.getDownloadURL();

  return {
    downloadUrl,
    storagePath,
    metadata: await ref.getMetadata(),
  };
}

/**
 * Upload a Base64-encoded string to Firebase Storage.
 *
 * @param {string} storagePath
 * @param {string} base64String - The raw base64 data (no data URI prefix).
 * @param {{ contentType?: string, customMetadata?: Object }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadBase64(storagePath, base64String, options = {}) {
  const ref = storage().ref(storagePath);

  const metadata = {};
  if (options.contentType) {
    metadata.contentType = options.contentType;
  }
  if (options.customMetadata) {
    metadata.customMetadata = options.customMetadata;
  }

  await ref.putString(
    base64String,
    'base64',
    Object.keys(metadata).length ? metadata : undefined,
  );

  const downloadUrl = await ref.getDownloadURL();

  return { downloadUrl, storagePath };
}

/**
 * Get the download URL for a file in Storage.
 *
 * @param {string} storagePath
 * @returns {Promise<string>}
 */
export async function getDownloadUrl(storagePath) {
  return storage().ref(storagePath).getDownloadURL();
}

/**
 * Get file metadata.
 *
 * @param {string} storagePath
 * @returns {Promise<Object>}
 */
export async function getFileMetadata(storagePath) {
  return storage().ref(storagePath).getMetadata();
}

/**
 * Update file metadata.
 *
 * @param {string} storagePath
 * @param {Object} metadata
 * @returns {Promise<Object>}
 */
export async function updateFileMetadata(storagePath, metadata) {
  return storage().ref(storagePath).updateMetadata(metadata);
}

/**
 * Delete a file from Storage.
 *
 * @param {string} storagePath
 * @returns {Promise<void>}
 */
export async function deleteFile(storagePath) {
  try {
    await storage().ref(storagePath).delete();
  } catch (error) {
    // Ignore "object-not-found" (already deleted).
    if (error.code !== 'storage/object-not-found') {
      throw error;
    }
  }
}

/**
 * List files in a directory (prefix). Supports pagination.
 *
 * @param {string} directoryPath
 * @param {{ maxResults?: number, pageToken?: string }} [options]
 * @returns {Promise<{ items: { name: string, fullPath: string }[], nextPageToken?: string }>}
 */
export async function listFiles(directoryPath, options = {}) {
  const listOptions = {};
  if (options.maxResults) listOptions.maxResults = options.maxResults;
  if (options.pageToken) listOptions.pageToken = options.pageToken;

  const result = await storage().ref(directoryPath).list(listOptions);

  return {
    items: result.items.map((ref) => ({
      name: ref.name,
      fullPath: ref.fullPath,
    })),
    nextPageToken: result.nextPageToken || null,
  };
}

// =========================================================================
//  DRAWING UPLOADS
// =========================================================================

/**
 * Upload a combined (final) drawing image.
 *
 * @param {string} coupleId
 * @param {string} localUri
 * @param {{ drawingId?: string, onProgress?: (p: number) => void }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadDrawing(coupleId, localUri, options = {}) {
  const filename = _buildFilename('drawing', options.drawingId);
  const storagePath = PATHS.drawings(coupleId, filename);

  return uploadFile(storagePath, localUri, {
    contentType: 'image/png',
    customMetadata: { coupleId, type: 'drawing' },
    onProgress: options.onProgress,
  });
}

/**
 * Upload a single partner's drawing half (for split-screen reveals).
 *
 * @param {string} coupleId
 * @param {string} partnerId
 * @param {string} localUri
 * @param {{ drawingId?: string, onProgress?: (p: number) => void }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadPartnerDrawing(coupleId, partnerId, localUri, options = {}) {
  const filename = _buildFilename('partner_drawing', options.drawingId);
  const storagePath = PATHS.drawingPartner(coupleId, partnerId, filename);

  return uploadFile(storagePath, localUri, {
    contentType: 'image/png',
    customMetadata: { coupleId, partnerId, type: 'partner_drawing' },
    onProgress: options.onProgress,
  });
}

/**
 * Upload a drawing from a Base64 canvas export.
 *
 * @param {string} coupleId
 * @param {string} base64Data
 * @param {{ drawingId?: string }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadDrawingBase64(coupleId, base64Data, options = {}) {
  const filename = _buildFilename('drawing', options.drawingId);
  const storagePath = PATHS.drawings(coupleId, filename);

  return uploadBase64(storagePath, base64Data, {
    contentType: 'image/png',
    customMetadata: { coupleId, type: 'drawing' },
  });
}

/**
 * Delete a drawing image from Storage.
 *
 * @param {string} storagePath - The full Storage path of the image.
 * @returns {Promise<void>}
 */
export async function deleteDrawing(storagePath) {
  return deleteFile(storagePath);
}

// =========================================================================
//  WALLPAPER UPLOADS
// =========================================================================

/**
 * Upload a wallpaper image.
 *
 * @param {string} coupleId
 * @param {string} localUri
 * @param {{ wallpaperId?: string, onProgress?: (p: number) => void }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadWallpaper(coupleId, localUri, options = {}) {
  const filename = _buildFilename('wallpaper', options.wallpaperId);
  const storagePath = PATHS.wallpapers(coupleId, filename);

  return uploadFile(storagePath, localUri, {
    contentType: 'image/png',
    customMetadata: { coupleId, type: 'wallpaper' },
    onProgress: options.onProgress,
  });
}

/**
 * Upload a wallpaper from Base64 data.
 *
 * @param {string} coupleId
 * @param {string} base64Data
 * @param {{ wallpaperId?: string }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadWallpaperBase64(coupleId, base64Data, options = {}) {
  const filename = _buildFilename('wallpaper', options.wallpaperId);
  const storagePath = PATHS.wallpapers(coupleId, filename);

  return uploadBase64(storagePath, base64Data, {
    contentType: 'image/png',
    customMetadata: { coupleId, type: 'wallpaper' },
  });
}

/**
 * Delete a wallpaper image from Storage.
 *
 * @param {string} storagePath
 * @returns {Promise<void>}
 */
export async function deleteWallpaper(storagePath) {
  return deleteFile(storagePath);
}

// =========================================================================
//  AVATAR UPLOADS
// =========================================================================

/**
 * Upload a user avatar image.
 *
 * @param {string} userId
 * @param {string} localUri
 * @param {{ onProgress?: (p: number) => void }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadAvatar(userId, localUri, options = {}) {
  const filename = `avatar_${Date.now()}.jpg`;
  const storagePath = PATHS.avatars(userId, filename);

  return uploadFile(storagePath, localUri, {
    contentType: 'image/jpeg',
    customMetadata: { userId, type: 'avatar' },
    onProgress: options.onProgress,
  });
}

/**
 * Upload an avatar from Base64 data.
 *
 * @param {string} userId
 * @param {string} base64Data
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadAvatarBase64(userId, base64Data) {
  const filename = `avatar_${Date.now()}.jpg`;
  const storagePath = PATHS.avatars(userId, filename);

  return uploadBase64(storagePath, base64Data, {
    contentType: 'image/jpeg',
    customMetadata: { userId, type: 'avatar' },
  });
}

/**
 * Delete a user's avatar from Storage.
 *
 * @param {string} storagePath
 * @returns {Promise<void>}
 */
export async function deleteAvatar(storagePath) {
  return deleteFile(storagePath);
}

/**
 * Replace a user's avatar. Deletes the old one (if provided) and uploads
 * the new one in a single call.
 *
 * @param {string} userId
 * @param {string} localUri
 * @param {string|null} [oldStoragePath]
 * @param {{ onProgress?: (p: number) => void }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function replaceAvatar(userId, localUri, oldStoragePath = null, options = {}) {
  if (oldStoragePath) {
    await deleteAvatar(oldStoragePath).catch(() => {});
  }
  return uploadAvatar(userId, localUri, options);
}

// =========================================================================
//  GALLERY IMAGE UPLOADS
// =========================================================================

/**
 * Upload a gallery image.
 *
 * @param {string} coupleId
 * @param {string} localUri
 * @param {{ galleryItemId?: string, onProgress?: (p: number) => void }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadGalleryImage(coupleId, localUri, options = {}) {
  const filename = _buildFilename('gallery', options.galleryItemId);
  const storagePath = PATHS.gallery(coupleId, filename);

  return uploadFile(storagePath, localUri, {
    contentType: 'image/png',
    customMetadata: { coupleId, type: 'gallery' },
    onProgress: options.onProgress,
  });
}

/**
 * Upload a gallery image from Base64 data.
 *
 * @param {string} coupleId
 * @param {string} base64Data
 * @param {{ galleryItemId?: string }} [options]
 * @returns {Promise<{ downloadUrl: string, storagePath: string }>}
 */
export async function uploadGalleryImageBase64(coupleId, base64Data, options = {}) {
  const filename = _buildFilename('gallery', options.galleryItemId);
  const storagePath = PATHS.gallery(coupleId, filename);

  return uploadBase64(storagePath, base64Data, {
    contentType: 'image/png',
    customMetadata: { coupleId, type: 'gallery' },
  });
}

/**
 * Delete a gallery image from Storage.
 *
 * @param {string} storagePath
 * @returns {Promise<void>}
 */
export async function deleteGalleryImage(storagePath) {
  return deleteFile(storagePath);
}

// =========================================================================
//  BULK OPERATIONS
// =========================================================================

/**
 * Delete all files under a given directory prefix.
 * Useful for cleaning up when a couple is deleted.
 *
 * @param {string} directoryPath
 * @returns {Promise<number>} Number of files deleted.
 */
export async function deleteDirectory(directoryPath) {
  let deleted = 0;
  let pageToken = null;

  do {
    const { items, nextPageToken } = await listFiles(directoryPath, {
      maxResults: 100,
      pageToken,
    });

    await Promise.all(
      items.map(async (item) => {
        try {
          await storage().ref(item.fullPath).delete();
          deleted++;
        } catch (_err) {
          // Ignore individual failures.
        }
      }),
    );

    pageToken = nextPageToken;
  } while (pageToken);

  return deleted;
}

/**
 * Delete all drawings for a couple.
 *
 * @param {string} coupleId
 * @returns {Promise<number>}
 */
export async function deleteAllDrawings(coupleId) {
  return deleteDirectory(`drawings/${coupleId}`);
}

/**
 * Delete all wallpapers for a couple.
 *
 * @param {string} coupleId
 * @returns {Promise<number>}
 */
export async function deleteAllWallpapers(coupleId) {
  return deleteDirectory(`wallpapers/${coupleId}`);
}

/**
 * Delete all gallery images for a couple.
 *
 * @param {string} coupleId
 * @returns {Promise<number>}
 */
export async function deleteAllGalleryImages(coupleId) {
  return deleteDirectory(`gallery/${coupleId}`);
}

/**
 * Delete all avatars for a user.
 *
 * @param {string} userId
 * @returns {Promise<number>}
 */
export async function deleteAllAvatars(userId) {
  return deleteDirectory(`avatars/${userId}`);
}

/**
 * Delete ALL storage data for a couple (drawings, wallpapers, gallery).
 *
 * @param {string} coupleId
 * @returns {Promise<{ drawings: number, wallpapers: number, gallery: number }>}
 */
export async function deleteAllCoupleStorage(coupleId) {
  const [drawings, wallpapers, gallery] = await Promise.all([
    deleteAllDrawings(coupleId),
    deleteAllWallpapers(coupleId),
    deleteAllGalleryImages(coupleId),
  ]);
  return { drawings, wallpapers, gallery };
}

// =========================================================================
//  INTERNALS
// =========================================================================

/**
 * Normalise a local URI for Firebase Storage's `putFile` method.
 * Android content:// URIs and file:// URIs work directly.
 * On iOS, strip the file:// prefix if present.
 *
 * @param {string} uri
 * @returns {string}
 */
function _normalizeUri(uri) {
  if (Platform.OS === 'ios' && uri.startsWith('file://')) {
    return uri;
  }
  return uri;
}

/**
 * Build a deterministic-ish filename with an optional identifier.
 *
 * @param {string} prefix
 * @param {string} [id]
 * @returns {string}
 */
function _buildFilename(prefix, id) {
  const ts = Date.now();
  const idPart = id ? `_${id}` : '';
  return `${prefix}${idPart}_${ts}.png`;
}
