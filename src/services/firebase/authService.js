import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * Call once at app startup (e.g. in App.js or index.js) to configure
 * Google Sign-In with your project's web client ID.
 *
 * @param {string} webClientId - The web client ID from Firebase console.
 */
export function configureGoogleSignIn(webClientId) {
  GoogleSignin.configure({ webClientId });
}

// ---------------------------------------------------------------------------
// Phone / OTP Authentication
// ---------------------------------------------------------------------------

/**
 * Send an OTP verification code to the given phone number.
 *
 * @param {string} phoneNumber - E.164 formatted phone number (e.g. "+14155552671").
 * @param {boolean} [forceResend=false] - If true, forces resending a new code.
 * @returns {Promise<import('@react-native-firebase/auth').ConfirmationResult>}
 *   A confirmation object whose `.confirm(code)` method verifies the OTP.
 */
export async function sendOtp(phoneNumber, forceResend = false) {
  try {
    const confirmation = await auth().signInWithPhoneNumber(
      phoneNumber,
      forceResend,
    );
    return confirmation;
  } catch (error) {
    throw _normalizeAuthError(error);
  }
}

/**
 * Verify the OTP code the user received and sign them in.
 *
 * @param {import('@react-native-firebase/auth').ConfirmationResult} confirmation
 *   The object returned by `sendOtp`.
 * @param {string} code - The 6-digit verification code.
 * @returns {Promise<import('@react-native-firebase/auth').UserCredential>}
 */
export async function verifyOtp(confirmation, code) {
  try {
    const userCredential = await confirmation.confirm(code);
    return userCredential;
  } catch (error) {
    throw _normalizeAuthError(error);
  }
}

/**
 * Advanced: manually create a phone auth credential without immediately
 * signing in. Useful for linking or re-authentication flows.
 *
 * @param {string} verificationId - The verification ID from the OTP request.
 * @param {string} code - The 6-digit verification code.
 * @returns {import('@react-native-firebase/auth').AuthCredential}
 */
export function buildPhoneCredential(verificationId, code) {
  return auth.PhoneAuthProvider.credential(verificationId, code);
}

// ---------------------------------------------------------------------------
// Google Sign-In
// ---------------------------------------------------------------------------

/**
 * Initiate the Google Sign-In flow and authenticate with Firebase.
 *
 * Make sure `configureGoogleSignIn` has been called first.
 *
 * @returns {Promise<import('@react-native-firebase/auth').UserCredential>}
 */
export async function signInWithGoogle() {
  try {
    // Ensure Google Play Services are available (Android).
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    // Trigger native Google Sign-In UI.
    const signInResult = await GoogleSignin.signIn();

    // Retrieve the ID token. The property name varies between library versions.
    const idToken = signInResult.data?.idToken || signInResult.idToken;

    if (!idToken) {
      throw new Error('Google Sign-In succeeded but no ID token was returned.');
    }

    // Build a Firebase credential and sign in.
    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const userCredential = await auth().signInWithCredential(googleCredential);

    return userCredential;
  } catch (error) {
    throw _normalizeAuthError(error);
  }
}

// ---------------------------------------------------------------------------
// Link Providers
// ---------------------------------------------------------------------------

/**
 * Link a Google account to the currently signed-in user.
 * Useful when a user initially signed in via phone and later wants to add Google.
 *
 * @returns {Promise<import('@react-native-firebase/auth').UserCredential>}
 */
export async function linkGoogleAccount() {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('No authenticated user to link.');
    }

    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const signInResult = await GoogleSignin.signIn();
    const idToken = signInResult.data?.idToken || signInResult.idToken;

    if (!idToken) {
      throw new Error('Google Sign-In succeeded but no ID token was returned.');
    }

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const userCredential = await currentUser.linkWithCredential(googleCredential);

    return userCredential;
  } catch (error) {
    throw _normalizeAuthError(error);
  }
}

/**
 * Link a phone number to the currently signed-in user.
 *
 * @param {string} verificationId
 * @param {string} code
 * @returns {Promise<import('@react-native-firebase/auth').UserCredential>}
 */
export async function linkPhoneNumber(verificationId, code) {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('No authenticated user to link.');
    }

    const phoneCredential = auth.PhoneAuthProvider.credential(verificationId, code);
    const userCredential = await currentUser.linkWithCredential(phoneCredential);

    return userCredential;
  } catch (error) {
    throw _normalizeAuthError(error);
  }
}

// ---------------------------------------------------------------------------
// Sign Out
// ---------------------------------------------------------------------------

/**
 * Sign the current user out of Firebase and (if applicable) Google.
 *
 * @returns {Promise<void>}
 */
export async function signOut() {
  try {
    // Revoke Google session if the user signed in via Google.
    const currentUser = auth().currentUser;
    if (currentUser) {
      const isGoogleLinked = currentUser.providerData.some(
        (provider) => provider.providerId === 'google.com',
      );
      if (isGoogleLinked) {
        try {
          await GoogleSignin.revokeAccess();
          await GoogleSignin.signOut();
        } catch (_ignored) {
          // Google sign-out failure is non-critical.
        }
      }
    }

    await auth().signOut();
  } catch (error) {
    throw _normalizeAuthError(error);
  }
}

// ---------------------------------------------------------------------------
// Current User Helpers
// ---------------------------------------------------------------------------

/**
 * Return the currently authenticated Firebase user, or `null`.
 *
 * @returns {import('@react-native-firebase/auth').FirebaseAuthTypes.User | null}
 */
export function getCurrentUser() {
  return auth().currentUser;
}

/**
 * Return the UID of the currently authenticated user, or `null`.
 *
 * @returns {string | null}
 */
export function getCurrentUserId() {
  return auth().currentUser?.uid ?? null;
}

/**
 * Reload the current user's profile from the Firebase backend.
 *
 * @returns {Promise<void>}
 */
export async function reloadCurrentUser() {
  const currentUser = auth().currentUser;
  if (currentUser) {
    await currentUser.reload();
  }
}

/**
 * Update the display name and/or photo URL of the currently signed-in user
 * on their Firebase Auth profile.
 *
 * @param {{ displayName?: string, photoURL?: string }} profile
 * @returns {Promise<void>}
 */
export async function updateUserProfile(profile) {
  const currentUser = auth().currentUser;
  if (!currentUser) {
    throw new Error('No authenticated user.');
  }
  await currentUser.updateProfile(profile);
}

// ---------------------------------------------------------------------------
// Auth State Listener
// ---------------------------------------------------------------------------

/**
 * Subscribe to authentication state changes.
 *
 * @param {(user: import('@react-native-firebase/auth').FirebaseAuthTypes.User | null) => void} callback
 *   Called with the user object when signed in, or `null` when signed out.
 * @returns {() => void} Unsubscribe function.
 */
export function onAuthStateChanged(callback) {
  return auth().onAuthStateChanged(callback);
}

/**
 * Subscribe to ID token changes (fires on sign-in, sign-out, and token refresh).
 *
 * @param {(user: import('@react-native-firebase/auth').FirebaseAuthTypes.User | null) => void} callback
 * @returns {() => void} Unsubscribe function.
 */
export function onIdTokenChanged(callback) {
  return auth().onIdTokenChanged(callback);
}

// ---------------------------------------------------------------------------
// Re-authentication
// ---------------------------------------------------------------------------

/**
 * Re-authenticate the current user with a phone credential.
 * Required before sensitive operations like account deletion.
 *
 * @param {string} verificationId
 * @param {string} code
 * @returns {Promise<import('@react-native-firebase/auth').UserCredential>}
 */
export async function reauthenticateWithPhone(verificationId, code) {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('No authenticated user.');
    }
    const credential = auth.PhoneAuthProvider.credential(verificationId, code);
    return await currentUser.reauthenticateWithCredential(credential);
  } catch (error) {
    throw _normalizeAuthError(error);
  }
}

/**
 * Re-authenticate the current user with Google.
 *
 * @returns {Promise<import('@react-native-firebase/auth').UserCredential>}
 */
export async function reauthenticateWithGoogle() {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('No authenticated user.');
    }

    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const signInResult = await GoogleSignin.signIn();
    const idToken = signInResult.data?.idToken || signInResult.idToken;

    if (!idToken) {
      throw new Error('Google Sign-In succeeded but no ID token was returned.');
    }

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    return await currentUser.reauthenticateWithCredential(googleCredential);
  } catch (error) {
    throw _normalizeAuthError(error);
  }
}

// ---------------------------------------------------------------------------
// Account Deletion
// ---------------------------------------------------------------------------

/**
 * Permanently delete the current user's Firebase Auth account.
 * The caller should re-authenticate the user beforehand.
 *
 * @returns {Promise<void>}
 */
export async function deleteAccount() {
  const currentUser = auth().currentUser;
  if (!currentUser) {
    throw new Error('No authenticated user.');
  }
  await currentUser.delete();
}

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

/**
 * Normalise Firebase Auth errors into a predictable shape.
 *
 * @param {Error} error
 * @returns {Error}
 */
function _normalizeAuthError(error) {
  const normalised = new Error(error.message || 'An authentication error occurred.');
  normalised.code = error.code || 'auth/unknown';
  normalised.originalError = error;
  return normalised;
}
