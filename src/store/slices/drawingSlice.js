import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const saveDrawing = createAsyncThunk(
  'drawing/saveDrawing',
  async ({ coupleId, drawingData, imageUri }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const storage = require('@react-native-firebase/storage').default;

      const drawingId = firestore().collection('drawings').doc().id;
      const storagePath = `drawings/${coupleId}/${drawingId}.png`;
      const reference = storage().ref(storagePath);
      await reference.putFile(imageUri);
      const imageUrl = await reference.getDownloadURL();

      const drawingDoc = {
        coupleId,
        type: drawingData.type || 'collaborative',
        prompt: drawingData.prompt || '',
        canvasWidth: drawingData.canvasWidth,
        canvasHeight: drawingData.canvasHeight,
        imageUrl,
        partner1ImageUrl: drawingData.partner1ImageUrl || '',
        partner2ImageUrl: drawingData.partner2ImageUrl || '',
        isRevealed: drawingData.isRevealed ?? true,
        likes: 0,
        isPublic: false,
        createdAt: firestore.FieldValue.serverTimestamp(),
        tags: drawingData.tags || [],
      };

      await firestore().collection('drawings').doc(drawingId).set(drawingDoc);

      await firestore().collection('couples').doc(coupleId).update({
        totalDrawings: firestore.FieldValue.increment(1),
        lastPlayedAt: firestore.FieldValue.serverTimestamp(),
      });

      return { id: drawingId, ...drawingDoc, imageUrl };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const fetchDrawings = createAsyncThunk(
  'drawing/fetchDrawings',
  async ({ coupleId, limit = 20, lastDoc = null }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      let query = firestore()
        .collection('drawings')
        .where('coupleId', '==', coupleId)
        .orderBy('createdAt', 'desc')
        .limit(limit);

      if (lastDoc) {
        query = query.startAfter(lastDoc);
      }

      const snapshot = await query.get();
      const drawings = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
      }));

      return {
        drawings,
        hasMore: snapshot.docs.length === limit,
        lastDoc: snapshot.docs[snapshot.docs.length - 1] || null,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const deleteDrawing = createAsyncThunk(
  'drawing/deleteDrawing',
  async ({ drawingId, coupleId, imageUrl }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const storage = require('@react-native-firebase/storage').default;

      await firestore().collection('drawings').doc(drawingId).delete();
      if (imageUrl) {
        await storage().refFromURL(imageUrl).delete();
      }
      await firestore().collection('couples').doc(coupleId).update({
        totalDrawings: firestore.FieldValue.increment(-1),
      });
      return drawingId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const drawingSlice = createSlice({
  name: 'drawing',
  initialState: {
    currentMode: null,
    currentPrompt: null,
    strokes: [],
    partnerStrokes: [],
    currentTool: 'brush',
    currentColor: '#000000',
    brushSize: 5,
    brushOpacity: 1,
    canvasState: 'waiting',
    isPartnerDrawing: false,
    drawings: [],
    recentDrawings: [],
    isLoading: false,
    isSaving: false,
    hasMore: true,
    error: null,
    undoStack: [],
    redoStack: [],
  },
  reducers: {
    setDrawingMode: (state, action) => {
      state.currentMode = action.payload;
    },
    setCurrentPrompt: (state, action) => {
      state.currentPrompt = action.payload;
    },
    setCurrentTool: (state, action) => {
      state.currentTool = action.payload;
    },
    setCurrentColor: (state, action) => {
      state.currentColor = action.payload;
    },
    setBrushSize: (state, action) => {
      state.brushSize = action.payload;
    },
    setBrushOpacity: (state, action) => {
      state.brushOpacity = action.payload;
    },
    addStroke: (state, action) => {
      state.undoStack.push([...state.strokes]);
      state.redoStack = [];
      state.strokes.push(action.payload);
      if (state.undoStack.length > 30) {
        state.undoStack.shift();
      }
    },
    setPartnerStrokes: (state, action) => {
      state.partnerStrokes = action.payload;
    },
    addPartnerStroke: (state, action) => {
      state.partnerStrokes.push(action.payload);
    },
    setCanvasState: (state, action) => {
      state.canvasState = action.payload;
    },
    setIsPartnerDrawing: (state, action) => {
      state.isPartnerDrawing = action.payload;
    },
    undoStroke: (state) => {
      if (state.undoStack.length > 0) {
        state.redoStack.push([...state.strokes]);
        state.strokes = state.undoStack.pop();
      }
    },
    redoStroke: (state) => {
      if (state.redoStack.length > 0) {
        state.undoStack.push([...state.strokes]);
        state.strokes = state.redoStack.pop();
      }
    },
    clearCanvas: (state) => {
      state.undoStack.push([...state.strokes]);
      state.redoStack = [];
      state.strokes = [];
    },
    resetDrawingState: (state) => {
      state.currentMode = null;
      state.currentPrompt = null;
      state.strokes = [];
      state.partnerStrokes = [];
      state.currentTool = 'brush';
      state.currentColor = '#000000';
      state.brushSize = 5;
      state.brushOpacity = 1;
      state.canvasState = 'waiting';
      state.isPartnerDrawing = false;
      state.undoStack = [];
      state.redoStack = [];
    },
    setRecentDrawings: (state, action) => {
      state.recentDrawings = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveDrawing.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(saveDrawing.fulfilled, (state, action) => {
        state.isSaving = false;
        state.drawings.unshift(action.payload);
        state.recentDrawings.unshift(action.payload);
        if (state.recentDrawings.length > 10) {
          state.recentDrawings = state.recentDrawings.slice(0, 10);
        }
      })
      .addCase(saveDrawing.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload;
      })
      .addCase(fetchDrawings.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchDrawings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.drawings = [...state.drawings, ...action.payload.drawings];
        state.hasMore = action.payload.hasMore;
      })
      .addCase(fetchDrawings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(deleteDrawing.fulfilled, (state, action) => {
        state.drawings = state.drawings.filter((d) => d.id !== action.payload);
        state.recentDrawings = state.recentDrawings.filter((d) => d.id !== action.payload);
      });
  },
});

export const {
  setDrawingMode,
  setCurrentPrompt,
  setCurrentTool,
  setCurrentColor,
  setBrushSize,
  setBrushOpacity,
  addStroke,
  setPartnerStrokes,
  addPartnerStroke,
  setCanvasState,
  setIsPartnerDrawing,
  undoStroke,
  redoStroke,
  clearCanvas,
  resetDrawingState,
  setRecentDrawings,
} = drawingSlice.actions;

export const selectCurrentMode = (state) => state.drawing.currentMode;
export const selectStrokes = (state) => state.drawing.strokes;
export const selectPartnerStrokes = (state) => state.drawing.partnerStrokes;
export const selectCurrentTool = (state) => state.drawing.currentTool;
export const selectCurrentColor = (state) => state.drawing.currentColor;
export const selectBrushSize = (state) => state.drawing.brushSize;
export const selectDrawings = (state) => state.drawing.drawings;
export const selectRecentDrawings = (state) => state.drawing.recentDrawings;
export const selectIsSaving = (state) => state.drawing.isSaving;

export default drawingSlice.reducer;
