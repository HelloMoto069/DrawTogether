import { setUser, setUserProfile } from '../slices/authSlice';
import { setCoupleData, setPartnerProfile } from '../slices/coupleSlice';

const FIRESTORE_SYNC_ACTIONS = [
  'auth/setUserProfile',
  'couple/setCoupleData',
];

const firebaseSyncMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  if (action.type.startsWith('settings/') && action.type !== 'settings/resetSettings') {
    const state = store.getState();
    const userId = state.auth.user?.uid;
    if (userId) {
      syncSettingsToFirestore(userId, state.settings).catch(() => {});
    }
  }

  return result;
};

const syncSettingsToFirestore = async (userId, settings) => {
  try {
    const firestore = require('@react-native-firebase/firestore').default;
    await firestore().collection('users').doc(userId).update({
      settings: {
        darkMode: settings.darkMode,
        notificationsEnabled: settings.notificationsEnabled,
        drawingQuality: settings.drawingQuality,
        autoSaveDrawings: settings.autoSaveDrawings,
        hapticFeedback: settings.hapticFeedback,
        soundEffects: settings.soundEffects,
        strokeSmoothing: settings.strokeSmoothing,
        showPartnerCursor: settings.showPartnerCursor,
      },
      updatedAt: firestore.FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.warn('Failed to sync settings to Firestore:', error.message);
  }
};

export default firebaseSyncMiddleware;
