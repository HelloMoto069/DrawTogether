import { NativeModules, Platform } from 'react-native';

const { WallpaperManager } = NativeModules;

/**
 * Set wallpaper from local file path (Android only)
 */
export const setWallpaper = async (imagePath, screenType = 'both') => {
  if (Platform.OS === 'android') {
    return await WallpaperManager.setWallpaper(imagePath, screenType);
  }

  // iOS: Can't set wallpaper programmatically
  // Return instructions for manual setup
  return {
    success: false,
    platform: 'ios',
    instructions: [
      'Save the image to your camera roll',
      'Go to Settings > Wallpaper',
      'Choose a New Wallpaper',
      'Select the saved image',
    ],
  };
};

/**
 * Set wallpaper from URL (Android only)
 */
export const setWallpaperFromUrl = async (imageUrl, screenType = 'both') => {
  if (Platform.OS === 'android') {
    return await WallpaperManager.setWallpaperFromUrl(imageUrl, screenType);
  }

  return {
    success: false,
    platform: 'ios',
    message: 'Please save the image and set it manually from Settings.',
  };
};

/**
 * Check wallpaper support
 */
export const isWallpaperSupported = async () => {
  if (Platform.OS === 'android') {
    return await WallpaperManager.isSupported();
  }
  return false;
};

/**
 * Check if lock screen wallpaper is supported
 */
export const isLockScreenSupported = async () => {
  if (Platform.OS === 'android') {
    return await WallpaperManager.isLockScreenSupported();
  }
  return false;
};
