import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const createWallpaper = createAsyncThunk(
  'wallpaper/createWallpaper',
  async ({ coupleId, createdBy, imageUri, appliedTo }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const storage = require('@react-native-firebase/storage').default;

      const wallpaperId = firestore().collection('wallpapers').doc().id;
      const storagePath = `wallpapers/${coupleId}/${wallpaperId}.png`;
      const reference = storage().ref(storagePath);
      await reference.putFile(imageUri);
      const imageUrl = await reference.getDownloadURL();

      const wallpaperDoc = {
        coupleId,
        createdBy,
        imageUrl,
        appliedTo: appliedTo || 'both',
        isActive: true,
        overlayDrawings: [],
        createdAt: firestore.FieldValue.serverTimestamp(),
        lastOverlayAt: null,
      };

      await firestore().collection('wallpapers').doc(wallpaperId).set(wallpaperDoc);

      await firestore().collection('couples').doc(coupleId).update({
        totalWallpapers: firestore.FieldValue.increment(1),
      });

      return {
        id: wallpaperId,
        ...wallpaperDoc,
        imageUrl,
        createdAt: new Date().toISOString(),
        lastOverlayAt: null,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const fetchWallpapers = createAsyncThunk(
  'wallpaper/fetchWallpapers',
  async ({ coupleId }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const snapshot = await firestore()
        .collection('wallpapers')
        .where('coupleId', '==', coupleId)
        .orderBy('createdAt', 'desc')
        .get();

      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
        lastOverlayAt: doc.data().lastOverlayAt?.toDate?.()?.toISOString() || null,
      }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const sendWallpaperToPartner = createAsyncThunk(
  'wallpaper/sendWallpaperToPartner',
  async ({ wallpaperId, partnerId, imageUrl }, { rejectWithValue }) => {
    try {
      const functions = require('@react-native-firebase/functions').default;
      await functions().httpsCallable('pushWallpaperToPartner')({
        wallpaperId,
        partnerId,
        imageUrl,
      });
      return { wallpaperId, sentTo: partnerId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const addOverlayToWallpaper = createAsyncThunk(
  'wallpaper/addOverlay',
  async ({ wallpaperId, coupleId, drawerId, overlayImageUri }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const storage = require('@react-native-firebase/storage').default;

      const overlayId = Date.now().toString();
      const storagePath = `wallpaper_overlays/${coupleId}/${overlayId}.png`;
      const reference = storage().ref(storagePath);
      await reference.putFile(overlayImageUri);
      const imageUrl = await reference.getDownloadURL();

      await firestore()
        .collection('wallpapers')
        .doc(wallpaperId)
        .update({
          overlayDrawings: firestore.FieldValue.arrayUnion({
            drawerId,
            imageUrl,
            timestamp: firestore.Timestamp.now(),
          }),
          lastOverlayAt: firestore.FieldValue.serverTimestamp(),
        });

      return { wallpaperId, overlayImageUrl: imageUrl };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const wallpaperSlice = createSlice({
  name: 'wallpaper',
  initialState: {
    wallpapers: [],
    activeWallpaper: null,
    partnerActiveWallpaper: null,
    currentOverlayStrokes: [],
    isCreating: false,
    isSending: false,
    isLoading: false,
    error: null,
  },
  reducers: {
    setActiveWallpaper: (state, action) => {
      state.activeWallpaper = action.payload;
    },
    setPartnerActiveWallpaper: (state, action) => {
      state.partnerActiveWallpaper = action.payload;
    },
    addOverlayStroke: (state, action) => {
      state.currentOverlayStrokes.push(action.payload);
    },
    clearOverlayStrokes: (state) => {
      state.currentOverlayStrokes = [];
    },
    clearWallpaperError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createWallpaper.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(createWallpaper.fulfilled, (state, action) => {
        state.isCreating = false;
        state.wallpapers.unshift(action.payload);
      })
      .addCase(createWallpaper.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload;
      })
      .addCase(fetchWallpapers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchWallpapers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallpapers = action.payload;
        state.activeWallpaper = action.payload.find((w) => w.isActive) || null;
      })
      .addCase(fetchWallpapers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(sendWallpaperToPartner.pending, (state) => {
        state.isSending = true;
      })
      .addCase(sendWallpaperToPartner.fulfilled, (state) => {
        state.isSending = false;
      })
      .addCase(sendWallpaperToPartner.rejected, (state, action) => {
        state.isSending = false;
        state.error = action.payload;
      });
  },
});

export const {
  setActiveWallpaper,
  setPartnerActiveWallpaper,
  addOverlayStroke,
  clearOverlayStrokes,
  clearWallpaperError,
} = wallpaperSlice.actions;

export const selectWallpapers = (state) => state.wallpaper.wallpapers;
export const selectActiveWallpaper = (state) => state.wallpaper.activeWallpaper;
export const selectIsCreatingWallpaper = (state) => state.wallpaper.isCreating;

export default wallpaperSlice.reducer;
