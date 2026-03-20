import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const signInWithPhone = createAsyncThunk(
  'auth/signInWithPhone',
  async ({ phoneNumber }, { rejectWithValue }) => {
    try {
      const auth = require('@react-native-firebase/auth').default;
      const confirmation = await auth().signInWithPhoneNumber(phoneNumber);
      return { verificationId: confirmation.verificationId, confirm: confirmation };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async ({ confirmation, code }, { rejectWithValue }) => {
    try {
      const userCredential = await confirmation.confirm(code);
      const user = userCredential.user;
      return {
        uid: user.uid,
        phoneNumber: user.phoneNumber,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const signInWithGoogle = createAsyncThunk(
  'auth/signInWithGoogle',
  async (_, { rejectWithValue }) => {
    try {
      const { GoogleSignin } = require('@react-native-google-signin/google-signin');
      const auth = require('@react-native-firebase/auth').default;
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken;
      if (!idToken) throw new Error('Google Sign-In failed: no idToken received');
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      const userCredential = await auth().signInWithCredential(googleCredential);
      const user = userCredential.user;
      return {
        uid: user.uid,
        phoneNumber: user.phoneNumber,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        isNewUser: userCredential.additionalUserInfo?.isNewUser ?? false,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const signInWithEmail = createAsyncThunk(
  'auth/signInWithEmail',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const auth = require('@react-native-firebase/auth').default;
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      const user = userCredential.user;
      return {
        uid: user.uid,
        phoneNumber: user.phoneNumber,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        isNewUser: false,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const signUpWithEmail = createAsyncThunk(
  'auth/signUpWithEmail',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const auth = require('@react-native-firebase/auth').default;
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;
      return {
        uid: user.uid,
        phoneNumber: user.phoneNumber,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        isNewUser: true,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const signOut = createAsyncThunk(
  'auth/signOut',
  async (_, { rejectWithValue }) => {
    try {
      const auth = require('@react-native-firebase/auth').default;
      await auth().signOut();
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    userProfile: null,
    isAuthenticated: false,
    isLoading: false,
    isProfileComplete: false,
    isPaired: false,
    pairingSkipped: false,
    confirmation: null,
    error: null,
    otpSent: false,
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    setUserProfile: (state, action) => {
      state.userProfile = action.payload;
      state.isProfileComplete = !!(action.payload?.displayName);
      state.isPaired = !!(action.payload?.partnerId) || state.pairingSkipped;
    },
    updateUserProfile: (state, action) => {
      state.userProfile = { ...state.userProfile, ...action.payload };
      state.isProfileComplete = !!(state.userProfile?.displayName);
      state.isPaired = !!(state.userProfile?.partnerId) || state.pairingSkipped;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearConfirmation: (state) => {
      state.confirmation = null;
      state.otpSent = false;
    },
    skipPairing: (state) => {
      state.isPaired = true;
      state.pairingSkipped = true;
    },
    resetAuth: (state) => {
      state.user = null;
      state.userProfile = null;
      state.isAuthenticated = false;
      state.isProfileComplete = false;
      state.isPaired = false;
      state.pairingSkipped = false;
      state.confirmation = null;
      state.error = null;
      state.otpSent = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signInWithPhone.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signInWithPhone.fulfilled, (state, action) => {
        state.isLoading = false;
        state.confirmation = action.payload;
        state.otpSent = true;
      })
      .addCase(signInWithPhone.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(verifyOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.confirmation = null;
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(signInWithGoogle.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signInWithGoogle.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signInWithGoogle.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(signInWithEmail.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signInWithEmail.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signInWithEmail.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(signUpWithEmail.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signUpWithEmail.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signUpWithEmail.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.userProfile = null;
        state.isAuthenticated = false;
        state.isProfileComplete = false;
        state.isPaired = false;
        state.isLoading = false;
      });
  },
});

export const {
  setUser,
  setUserProfile,
  updateUserProfile,
  clearError,
  clearConfirmation,
  skipPairing,
  resetAuth,
} = authSlice.actions;

export const selectUser = (state) => state.auth.user;
export const selectUserProfile = (state) => state.auth.userProfile;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsProfileComplete = (state) => state.auth.isProfileComplete;
export const selectIsPaired = (state) => state.auth.isPaired;
export const selectAuthLoading = (state) => state.auth.isLoading;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
