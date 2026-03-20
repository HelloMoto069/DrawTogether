import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import database from '@react-native-firebase/database';
import { selectUser, selectUserProfile } from '../store/slices/authSlice';
import { selectCoupleData } from '../store/slices/coupleSlice';
import {
  addOverlayStroke,
  clearOverlayStrokes,
} from '../store/slices/wallpaperSlice';
import { REALTIME_PATHS } from '../utils/constants';

/**
 * useWallpaperOverlay - Wallpaper overlay listener hook.
 *
 * Listens to wallpaperOverlay/{coupleId} in Firebase Realtime Database
 * for overlay stroke changes. Tracks which wallpaper is being drawn on
 * and whether the partner is actively drawing an overlay.
 */
const useWallpaperOverlay = (wallpaperId = null) => {
  const dispatch = useDispatch();

  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);

  const myUserId = user?.uid;
  const coupleId = coupleData?.id || userProfile?.coupleId;
  const partnerId = userProfile?.partnerId;

  const [overlayStrokes, setOverlayStrokes] = useState([]);
  const [isPartnerDrawingOnWallpaper, setIsPartnerDrawingOnWallpaper] =
    useState(false);
  const [activeWallpaperId, setActiveWallpaperId] = useState(
    wallpaperId || null,
  );
  const [partnerCurrentOverlayStroke, setPartnerCurrentOverlayStroke] =
    useState(null);

  const subscribersRef = useRef([]);

  /**
   * Returns the RTDB reference for the couple's wallpaper overlay node.
   */
  const getOverlayRef = useCallback(() => {
    if (!coupleId) return null;
    return database().ref(
      `${REALTIME_PATHS.WALLPAPER_OVERLAY}/${coupleId}`,
    );
  }, [coupleId]);

  /**
   * Subscribe to overlay data for the couple.
   */
  useEffect(() => {
    if (!coupleId) return;

    const overlayRef = getOverlayRef();
    if (!overlayRef) return;

    // Listen for the active wallpaper being drawn on
    const activeWallpaperListener = overlayRef
      .child('activeWallpaperId')
      .on('value', (snapshot) => {
        const id = snapshot.val();
        setActiveWallpaperId(id || null);
      });

    // Listen for partner's drawing status on the wallpaper
    const partnerDrawingRef = partnerId
      ? overlayRef.child(`drawers/${partnerId}`)
      : null;

    let partnerDrawingListener = null;
    if (partnerDrawingRef) {
      partnerDrawingListener = partnerDrawingRef.on('value', (snapshot) => {
        const data = snapshot.val();
        setIsPartnerDrawingOnWallpaper(data?.isDrawing || false);
        setPartnerCurrentOverlayStroke(data?.currentStroke || null);
      });
    }

    // Listen for committed overlay strokes (child_added)
    const strokesListener = overlayRef
      .child('strokes')
      .on('child_added', (snapshot) => {
        const stroke = snapshot.val();
        if (stroke) {
          setOverlayStrokes((prev) => [...prev, stroke]);
          dispatch(addOverlayStroke(stroke));
        }
      });

    // Store subscribers for cleanup
    subscribersRef.current = [
      {
        ref: overlayRef.child('activeWallpaperId'),
        event: 'value',
        listener: activeWallpaperListener,
      },
      {
        ref: overlayRef.child('strokes'),
        event: 'child_added',
        listener: strokesListener,
      },
    ];

    if (partnerDrawingRef && partnerDrawingListener) {
      subscribersRef.current.push({
        ref: partnerDrawingRef,
        event: 'value',
        listener: partnerDrawingListener,
      });
    }

    // Load existing overlay strokes on mount
    overlayRef
      .child('strokes')
      .once('value')
      .then((snapshot) => {
        const data = snapshot.val();
        if (data) {
          const strokesArray = Object.values(data);
          setOverlayStrokes(strokesArray);
        }
      });

    return () => {
      subscribersRef.current.forEach(({ ref, event, listener }) => {
        ref.off(event, listener);
      });
      subscribersRef.current = [];
    };
  }, [coupleId, partnerId, getOverlayRef, dispatch]);

  /**
   * Write a new overlay stroke to RTDB so the partner can see it.
   */
  const addOverlayStrokeToFirebase = useCallback(
    (stroke) => {
      const overlayRef = getOverlayRef();
      if (!overlayRef) return;

      const strokeId = `${myUserId}_${Date.now()}`;
      const strokeData = {
        ...stroke,
        id: strokeId,
        drawerId: myUserId,
        timestamp: database.ServerValue.TIMESTAMP,
      };

      overlayRef.child(`strokes/${strokeId}`).set(strokeData);
    },
    [getOverlayRef, myUserId],
  );

  /**
   * Update own drawing status on the wallpaper overlay.
   */
  const setDrawingStatus = useCallback(
    (isDrawing, currentStroke = null) => {
      const overlayRef = getOverlayRef();
      if (!overlayRef || !myUserId) return;

      overlayRef.child(`drawers/${myUserId}`).set({
        isDrawing,
        currentStroke,
        lastUpdated: database.ServerValue.TIMESTAMP,
      });
    },
    [getOverlayRef, myUserId],
  );

  /**
   * Set the active wallpaper that is being drawn on.
   */
  const setActiveWallpaper = useCallback(
    (wpId) => {
      const overlayRef = getOverlayRef();
      if (!overlayRef) return;

      overlayRef.child('activeWallpaperId').set(wpId);
    },
    [getOverlayRef],
  );

  /**
   * Clear all overlay strokes from RTDB and local state.
   */
  const clearOverlay = useCallback(() => {
    const overlayRef = getOverlayRef();
    if (!overlayRef) return;

    overlayRef.child('strokes').set(null);
    setOverlayStrokes([]);
    dispatch(clearOverlayStrokes());
  }, [getOverlayRef, dispatch]);

  return {
    overlayStrokes,
    isPartnerDrawingOnWallpaper,
    activeWallpaperId,
    partnerCurrentOverlayStroke,
    addOverlayStroke: addOverlayStrokeToFirebase,
    setDrawingStatus,
    setActiveWallpaper,
    clearOverlay,
  };
};

export default useWallpaperOverlay;
