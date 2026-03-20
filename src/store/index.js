import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import authReducer from './slices/authSlice';
import coupleReducer from './slices/coupleSlice';
import drawingReducer from './slices/drawingSlice';
import wallpaperReducer from './slices/wallpaperSlice';
import galleryReducer from './slices/gallerySlice';
import settingsReducer from './slices/settingsSlice';
import firebaseSyncMiddleware from './middleware/firebaseSync';

const rootReducer = combineReducers({
  auth: authReducer,
  couple: coupleReducer,
  drawing: drawingReducer,
  wallpaper: wallpaperReducer,
  gallery: galleryReducer,
  settings: settingsReducer,
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'couple', 'settings'],
  blacklist: ['drawing'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(firebaseSyncMiddleware),
});

export const persistor = persistStore(store);
