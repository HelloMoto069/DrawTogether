import { createSlice } from '@reduxjs/toolkit';

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    darkMode: false,
    language: 'en',
    notificationsEnabled: true,
    drawingNotifications: true,
    wallpaperNotifications: true,
    dailyPromptNotifications: true,
    streakNotifications: true,
    socialNotifications: true,
    wallpaperUpdateFrequency: 'realtime',
    drawingQuality: 'high',
    autoSaveDrawings: true,
    hapticFeedback: true,
    soundEffects: true,
    strokeSmoothing: true,
    showPartnerCursor: true,
  },
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    toggleNotifications: (state) => {
      state.notificationsEnabled = !state.notificationsEnabled;
    },
    updateNotificationSetting: (state, action) => {
      const { key, value } = action.payload;
      state[key] = value;
    },
    setWallpaperUpdateFrequency: (state, action) => {
      state.wallpaperUpdateFrequency = action.payload;
    },
    setDrawingQuality: (state, action) => {
      state.drawingQuality = action.payload;
    },
    toggleAutoSave: (state) => {
      state.autoSaveDrawings = !state.autoSaveDrawings;
    },
    toggleHapticFeedback: (state) => {
      state.hapticFeedback = !state.hapticFeedback;
    },
    toggleSoundEffects: (state) => {
      state.soundEffects = !state.soundEffects;
    },
    toggleStrokeSmoothing: (state) => {
      state.strokeSmoothing = !state.strokeSmoothing;
    },
    toggleShowPartnerCursor: (state) => {
      state.showPartnerCursor = !state.showPartnerCursor;
    },
    resetSettings: () => settingsSlice.getInitialState(),
  },
});

export const {
  toggleDarkMode,
  setLanguage,
  toggleNotifications,
  updateNotificationSetting,
  setWallpaperUpdateFrequency,
  setDrawingQuality,
  toggleAutoSave,
  toggleHapticFeedback,
  toggleSoundEffects,
  toggleStrokeSmoothing,
  toggleShowPartnerCursor,
  resetSettings,
} = settingsSlice.actions;

export const selectDarkMode = (state) => state.settings.darkMode;
export const selectSettings = (state) => state.settings;

export default settingsSlice.reducer;
