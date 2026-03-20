import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchGalleryItems = createAsyncThunk(
  'gallery/fetchItems',
  async ({ coupleId, limit = 20, lastDoc = null }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      let query = firestore()
        .collection('gallery')
        .where('coupleId', '==', coupleId)
        .orderBy('sharedAt', 'desc')
        .limit(limit);

      if (lastDoc) {
        query = query.startAfter(lastDoc);
      }

      const snapshot = await query.get();
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        sharedAt: doc.data().sharedAt?.toDate?.()?.toISOString() || null,
      }));

      return { items, hasMore: snapshot.docs.length === limit };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const fetchPublicGallery = createAsyncThunk(
  'gallery/fetchPublic',
  async ({ limit = 20, lastDoc = null }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      let query = firestore()
        .collection('gallery')
        .where('isPublic', '==', true)
        .orderBy('communityLikes', 'desc')
        .limit(limit);

      if (lastDoc) {
        query = query.startAfter(lastDoc);
      }

      const snapshot = await query.get();
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        sharedAt: doc.data().sharedAt?.toDate?.()?.toISOString() || null,
      }));

      return { items, hasMore: snapshot.docs.length === limit };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const addToGallery = createAsyncThunk(
  'gallery/addItem',
  async ({ coupleId, drawingId, imageUrl, caption, isPublic, tags }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const galleryId = firestore().collection('gallery').doc().id;

      const galleryItem = {
        coupleId,
        drawingId,
        imageUrl,
        caption: caption || '',
        isPublic: isPublic || false,
        communityLikes: 0,
        sharedAt: firestore.FieldValue.serverTimestamp(),
        tags: tags || [],
      };

      await firestore().collection('gallery').doc(galleryId).set(galleryItem);
      return { id: galleryId, ...galleryItem };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const likeGalleryItem = createAsyncThunk(
  'gallery/likeItem',
  async ({ galleryItemId }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      await firestore()
        .collection('gallery')
        .doc(galleryItemId)
        .update({
          communityLikes: firestore.FieldValue.increment(1),
        });
      return galleryItemId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const deleteGalleryItem = createAsyncThunk(
  'gallery/deleteItem',
  async ({ galleryItemId }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      await firestore().collection('gallery').doc(galleryItemId).delete();
      return galleryItemId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const gallerySlice = createSlice({
  name: 'gallery',
  initialState: {
    items: [],
    publicItems: [],
    favorites: [],
    selectedItem: null,
    isLoading: false,
    hasMore: true,
    publicHasMore: true,
    error: null,
    filter: 'all',
  },
  reducers: {
    setSelectedItem: (state, action) => {
      state.selectedItem = action.payload;
    },
    setFilter: (state, action) => {
      state.filter = action.payload;
    },
    toggleFavorite: (state, action) => {
      const id = action.payload;
      const index = state.favorites.indexOf(id);
      if (index > -1) {
        state.favorites.splice(index, 1);
      } else {
        state.favorites.push(id);
      }
    },
    clearGallery: (state) => {
      state.items = [];
      state.publicItems = [];
      state.hasMore = true;
      state.publicHasMore = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGalleryItems.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchGalleryItems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = [...state.items, ...action.payload.items];
        state.hasMore = action.payload.hasMore;
      })
      .addCase(fetchGalleryItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchPublicGallery.fulfilled, (state, action) => {
        state.publicItems = [...state.publicItems, ...action.payload.items];
        state.publicHasMore = action.payload.hasMore;
      })
      .addCase(addToGallery.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(likeGalleryItem.fulfilled, (state, action) => {
        const item = state.publicItems.find((i) => i.id === action.payload);
        if (item) {
          item.communityLikes += 1;
        }
      })
      .addCase(deleteGalleryItem.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i.id !== action.payload);
      });
  },
});

export const { setSelectedItem, setFilter, toggleFavorite, clearGallery } = gallerySlice.actions;

export const selectGalleryItems = (state) => state.gallery.items;
export const selectPublicGalleryItems = (state) => state.gallery.publicItems;
export const selectFavorites = (state) => state.gallery.favorites;
export const selectGalleryLoading = (state) => state.gallery.isLoading;

export default gallerySlice.reducer;
