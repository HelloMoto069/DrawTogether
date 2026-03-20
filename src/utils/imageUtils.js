import { Platform, PixelRatio } from 'react-native';
import { IMAGE_QUALITY, MAX_IMAGE_DIMENSION, THUMBNAIL_SIZE } from './constants';

/**
 * Get device screen dimensions for wallpaper
 */
export const getDeviceDimensions = () => {
  const { width, height } = require('react-native').Dimensions.get('screen');
  const pixelRatio = PixelRatio.get();
  return {
    width: width * pixelRatio,
    height: height * pixelRatio,
    displayWidth: width,
    displayHeight: height,
    pixelRatio,
  };
};

/**
 * Capture canvas view as image
 */
export const captureCanvas = async (viewRef, options = {}) => {
  try {
    const ViewShot = require('react-native-view-shot');
    const uri = await ViewShot.captureRef(viewRef, {
      format: options.format || 'png',
      quality: options.quality || IMAGE_QUALITY,
      width: options.width,
      height: options.height,
      result: options.result || 'tmpfile',
    });
    return uri;
  } catch (error) {
    console.error('Canvas capture failed:', error);
    throw error;
  }
};

/**
 * Merge two images (for blind mode reveal)
 */
export const mergeImages = async (image1Uri, image2Uri, width, height) => {
  // This is handled server-side via Cloud Functions
  // Client-side alternative using Skia
  return { image1Uri, image2Uri, width, height };
};

/**
 * Generate a unique filename for uploads
 */
export const generateImageFilename = (prefix = 'drawing', extension = 'png') => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${random}.${extension}`;
};

/**
 * Get MIME type from file extension
 */
export const getMimeType = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  const types = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
  };
  return types[ext] || 'image/png';
};

/**
 * Calculate image dimensions while maintaining aspect ratio
 */
export const calculateAspectRatio = (originalWidth, originalHeight, maxWidth, maxHeight) => {
  const ratio = Math.min(maxWidth / originalWidth, maxHeight / originalHeight);
  return {
    width: Math.round(originalWidth * ratio),
    height: Math.round(originalHeight * ratio),
  };
};

/**
 * Check if the image needs resizing
 */
export const needsResize = (width, height, maxDim = MAX_IMAGE_DIMENSION) => {
  return width > maxDim || height > maxDim;
};

/**
 * Convert hex color to RGBA
 */
export const hexToRGBA = (hex, alpha = 1) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/**
 * Convert RGBA to hex
 */
export const rgbaToHex = (r, g, b) => {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

/**
 * Create a phone mockup frame dimensions
 */
export const getPhoneMockupDimensions = (containerWidth) => {
  const phoneRatio = 19.5 / 9;
  const phoneWidth = containerWidth * 0.6;
  const phoneHeight = phoneWidth * phoneRatio;
  return {
    width: phoneWidth,
    height: Math.min(phoneHeight, containerWidth * 1.2),
    borderRadius: phoneWidth * 0.08,
  };
};
