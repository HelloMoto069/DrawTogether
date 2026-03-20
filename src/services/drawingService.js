import { captureCanvas } from '../utils/imageUtils';
import { generateImageFilename } from '../utils/imageUtils';

/**
 * Capture and export canvas as image
 */
export const exportCanvasAsImage = async (canvasRef, options = {}) => {
  try {
    const uri = await captureCanvas(canvasRef, {
      format: 'png',
      quality: options.quality || 0.8,
      width: options.width,
      height: options.height,
    });
    return uri;
  } catch (error) {
    console.error('Failed to export canvas:', error);
    throw error;
  }
};

/**
 * Prepare drawing data for saving
 */
export const prepareDrawingData = ({ mode, prompt, canvasWidth, canvasHeight, tags = [] }) => {
  return {
    type: mode || 'collaborative',
    prompt: prompt || '',
    canvasWidth,
    canvasHeight,
    isRevealed: mode !== 'blind',
    tags,
  };
};

/**
 * Share drawing to social media
 */
export const shareDrawing = async (imageUrl, caption = '') => {
  try {
    const Share = require('react-native-share').default;
    await Share.open({
      title: 'Draw Together Creation',
      message: caption || 'Check out our couple drawing! Made with Draw Together',
      url: imageUrl,
      type: 'image/png',
    });
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Download drawing to device gallery
 */
export const downloadDrawing = async (imageUrl) => {
  try {
    const { CameraRoll } = require('@react-native-camera-roll/camera-roll');
    await CameraRoll.save(imageUrl, { type: 'photo' });
    return true;
  } catch (error) {
    console.error('Failed to download:', error);
    return false;
  }
};
