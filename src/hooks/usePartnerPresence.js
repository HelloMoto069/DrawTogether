import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AppState } from 'react-native';
import database from '@react-native-firebase/database';
import { selectUser, selectUserProfile } from '../store/slices/authSlice';
import { setPartnerOnline } from '../store/slices/coupleSlice';
import { REALTIME_PATHS } from '../utils/constants';

/**
 * usePartnerPresence - Partner online status hook.
 *
 * Manages the current user's presence at presence/{userId} and
 * listens to the partner's presence node for real-time online/offline
 * status. Uses onDisconnect() so the user is automatically marked
 * offline when their connection drops.
 */
const usePartnerPresence = (currentScreen = null) => {
  const dispatch = useDispatch();

  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);

  const myUserId = user?.uid;
  const partnerId = userProfile?.partnerId;

  const [isPartnerOnline, setIsPartnerOnline] = useState(false);
  const [partnerLastSeen, setPartnerLastSeen] = useState(null);
  const [partnerScreen, setPartnerScreen] = useState(null);

  const partnerListenerRef = useRef(null);
  const connectedListenerRef = useRef(null);
  const appStateRef = useRef(AppState.currentState);

  /**
   * Returns the RTDB reference for a user's presence node.
   */
  const getPresenceRef = useCallback(
    (userId) => {
      if (!userId) return null;
      return database().ref(`${REALTIME_PATHS.PRESENCE}/${userId}`);
    },
    [],
  );

  /**
   * Write the current user's online presence to RTDB and register
   * an onDisconnect handler to mark them offline automatically.
   */
  const setOnline = useCallback(() => {
    const presenceRef = getPresenceRef(myUserId);
    if (!presenceRef) return;

    const presenceData = {
      online: true,
      lastSeen: database.ServerValue.TIMESTAMP,
      currentScreen: currentScreen || null,
    };

    presenceRef.set(presenceData).catch(() => {});

    // When the client disconnects, mark offline with a final timestamp
    presenceRef.onDisconnect().set({
      online: false,
      lastSeen: database.ServerValue.TIMESTAMP,
      currentScreen: null,
    }).catch(() => {});
  }, [getPresenceRef, myUserId, currentScreen]);

  /**
   * Explicitly mark the current user as offline.
   */
  const setOffline = useCallback(() => {
    const presenceRef = getPresenceRef(myUserId);
    if (!presenceRef) return;

    presenceRef.set({
      online: false,
      lastSeen: database.ServerValue.TIMESTAMP,
      currentScreen: null,
    }).catch(() => {});
  }, [getPresenceRef, myUserId]);

  /**
   * Update the currentScreen field without touching online/lastSeen.
   */
  const updateCurrentScreen = useCallback(
    (screen) => {
      const presenceRef = getPresenceRef(myUserId);
      if (!presenceRef) return;

      presenceRef.update({
        currentScreen: screen,
        lastSeen: database.ServerValue.TIMESTAMP,
      }).catch(() => {});
    },
    [getPresenceRef, myUserId],
  );

  /**
   * Manage own presence based on Firebase .info/connected and
   * React Native AppState changes.
   */
  useEffect(() => {
    if (!myUserId) return;

    // Listen to Firebase's built-in connectivity node
    const connectedRef = database().ref('.info/connected');
    const onConnected = connectedRef.on('value', (snapshot) => {
      if (snapshot.val() === true) {
        setOnline();
      }
    });

    connectedListenerRef.current = { ref: connectedRef, listener: onConnected };

    // Listen to app foreground/background transitions
    const appStateSubscription = AppState.addEventListener(
      'change',
      (nextAppState) => {
        if (
          appStateRef.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          setOnline();
        } else if (nextAppState.match(/inactive|background/)) {
          setOffline();
        }
        appStateRef.current = nextAppState;
      },
    );

    // Mark online immediately on mount
    setOnline();

    return () => {
      // Cleanup connection listener
      if (connectedListenerRef.current) {
        connectedListenerRef.current.ref.off(
          'value',
          connectedListenerRef.current.listener,
        );
        connectedListenerRef.current = null;
      }

      // Cleanup app state listener
      if (appStateSubscription) {
        appStateSubscription.remove();
      }

      // Mark offline on unmount
      setOffline();
    };
  }, [myUserId, setOnline, setOffline]);

  /**
   * Update the currentScreen field whenever it changes.
   */
  useEffect(() => {
    if (myUserId && currentScreen) {
      updateCurrentScreen(currentScreen);
    }
  }, [myUserId, currentScreen, updateCurrentScreen]);

  /**
   * Subscribe to the partner's presence node.
   */
  useEffect(() => {
    if (!partnerId) return;

    const partnerRef = getPresenceRef(partnerId);
    if (!partnerRef) return;

    const listener = partnerRef.on('value', (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const online = data.online || false;
        const lastSeen = data.lastSeen || null;
        const screen = data.currentScreen || null;

        setIsPartnerOnline(online);
        setPartnerLastSeen(lastSeen);
        setPartnerScreen(screen);

        dispatch(
          setPartnerOnline({
            online,
            lastSeen,
          }),
        );
      } else {
        setIsPartnerOnline(false);
        setPartnerLastSeen(null);
        setPartnerScreen(null);

        dispatch(
          setPartnerOnline({
            online: false,
            lastSeen: null,
          }),
        );
      }
    });

    partnerListenerRef.current = { ref: partnerRef, listener };

    return () => {
      if (partnerListenerRef.current) {
        partnerListenerRef.current.ref.off(
          'value',
          partnerListenerRef.current.listener,
        );
        partnerListenerRef.current = null;
      }
    };
  }, [partnerId, getPresenceRef, dispatch]);

  return {
    isPartnerOnline,
    partnerLastSeen,
    currentScreen: partnerScreen,
  };
};

export default usePartnerPresence;
