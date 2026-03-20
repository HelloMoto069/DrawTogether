import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const pairWithPartner = createAsyncThunk(
  'couple/pairWithPartner',
  async ({ myUserId, partnerCode }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const usersRef = firestore().collection('users');
      const snapshot = await usersRef.where('pairCode', '==', partnerCode).get();

      if (snapshot.empty) {
        return rejectWithValue('Invalid pair code. No user found.');
      }

      const partnerDoc = snapshot.docs[0];
      const partnerId = partnerDoc.id;
      const partnerData = partnerDoc.data();

      if (partnerData.partnerId) {
        return rejectWithValue('This user is already paired with someone.');
      }

      if (partnerId === myUserId) {
        return rejectWithValue("You can't pair with yourself!");
      }

      const coupleId = [myUserId, partnerId].sort().join('_');

      await firestore().collection('couples').doc(coupleId).set({
        partner1Id: myUserId,
        partner2Id: partnerId,
        coupleNickname: '',
        streak: 0,
        totalDrawings: 0,
        totalWallpapers: 0,
        createdAt: firestore.FieldValue.serverTimestamp(),
        lastPlayedAt: null,
      });

      const batch = firestore().batch();
      batch.update(usersRef.doc(myUserId), { partnerId, coupleId });
      batch.update(usersRef.doc(partnerId), { partnerId: myUserId, coupleId });
      await batch.commit();

      return {
        coupleId,
        partnerId,
        partnerName: partnerData.displayName,
        partnerAvatar: partnerData.avatar,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const fetchCoupleData = createAsyncThunk(
  'couple/fetchCoupleData',
  async ({ coupleId }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const doc = await firestore().collection('couples').doc(coupleId).get();
      if (!doc.exists) {
        return rejectWithValue('Couple not found');
      }
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const fetchPartnerProfile = createAsyncThunk(
  'couple/fetchPartnerProfile',
  async ({ partnerId }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const doc = await firestore().collection('users').doc(partnerId).get();
      if (!doc.exists) {
        return rejectWithValue('Partner not found');
      }
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const updateCoupleName = createAsyncThunk(
  'couple/updateCoupleName',
  async ({ coupleId, nickname }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      await firestore().collection('couples').doc(coupleId).update({
        coupleNickname: nickname,
      });
      return nickname;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const unpairCouple = createAsyncThunk(
  'couple/unpairCouple',
  async ({ coupleId, myUserId, partnerId }, { rejectWithValue }) => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const batch = firestore().batch();
      batch.delete(firestore().collection('couples').doc(coupleId));
      batch.update(firestore().collection('users').doc(myUserId), {
        partnerId: null,
        coupleId: null,
      });
      batch.update(firestore().collection('users').doc(partnerId), {
        partnerId: null,
        coupleId: null,
      });
      await batch.commit();
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const coupleSlice = createSlice({
  name: 'couple',
  initialState: {
    coupleData: null,
    partnerProfile: null,
    partnerOnline: false,
    partnerLastSeen: null,
    isLoading: false,
    isPairing: false,
    error: null,
  },
  reducers: {
    setPartnerOnline: (state, action) => {
      state.partnerOnline = action.payload.online;
      state.partnerLastSeen = action.payload.lastSeen;
    },
    updateStreak: (state, action) => {
      if (state.coupleData) {
        state.coupleData.streak = action.payload;
      }
    },
    incrementTotalDrawings: (state) => {
      if (state.coupleData) {
        state.coupleData.totalDrawings += 1;
      }
    },
    incrementTotalWallpapers: (state) => {
      if (state.coupleData) {
        state.coupleData.totalWallpapers += 1;
      }
    },
    clearCoupleData: (state) => {
      state.coupleData = null;
      state.partnerProfile = null;
      state.partnerOnline = false;
      state.partnerLastSeen = null;
    },
    clearCoupleError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(pairWithPartner.pending, (state) => {
        state.isPairing = true;
        state.error = null;
      })
      .addCase(pairWithPartner.fulfilled, (state, action) => {
        state.isPairing = false;
        state.partnerProfile = {
          id: action.payload.partnerId,
          displayName: action.payload.partnerName,
          avatar: action.payload.partnerAvatar,
        };
      })
      .addCase(pairWithPartner.rejected, (state, action) => {
        state.isPairing = false;
        state.error = action.payload;
      })
      .addCase(fetchCoupleData.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCoupleData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.coupleData = action.payload;
      })
      .addCase(fetchCoupleData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchPartnerProfile.fulfilled, (state, action) => {
        state.partnerProfile = action.payload;
      })
      .addCase(updateCoupleName.fulfilled, (state, action) => {
        if (state.coupleData) {
          state.coupleData.coupleNickname = action.payload;
        }
      })
      .addCase(unpairCouple.fulfilled, (state) => {
        state.coupleData = null;
        state.partnerProfile = null;
        state.partnerOnline = false;
        state.partnerLastSeen = null;
      });
  },
});

export const {
  setPartnerOnline,
  updateStreak,
  incrementTotalDrawings,
  incrementTotalWallpapers,
  clearCoupleData,
  clearCoupleError,
} = coupleSlice.actions;

export const selectCoupleData = (state) => state.couple.coupleData;
export const selectPartnerProfile = (state) => state.couple.partnerProfile;
export const selectPartnerOnline = (state) => state.couple.partnerOnline;
export const selectIsPairing = (state) => state.couple.isPairing;
export const selectCoupleError = (state) => state.couple.error;

export default coupleSlice.reducer;
