import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import database from '@react-native-firebase/database';
import {
  setPartnerStrokes,
  addPartnerStroke,
  setIsPartnerDrawing,
} from '../store/slices/drawingSlice';
import { selectUser, selectUserProfile } from '../store/slices/authSlice';
import { selectCoupleData } from '../store/slices/coupleSlice';
import {
  CANVAS_SYNC_INTERVAL,
  MAX_STROKES_PER_BATCH,
  REALTIME_PATHS,
} from '../utils/constants';

/**
 * useDrawingSync - Real-time drawing synchronization hook.
 *
 * Syncs strokes between partners through Firebase Realtime Database.
 * Writes own strokes to liveCanvas/{coupleId}/{myUserId} and listens
 * to liveCanvas/{coupleId}/{partnerId} for the partner's strokes.
 * Batches outgoing points every CANVAS_SYNC_INTERVAL ms for performance.
 */
const useDrawingSync = () => {
  const dispatch = useDispatch();

  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);

  const myUserId = user?.uid;
  const coupleId = coupleData?.id || userProfile?.coupleId;
  const partnerId = userProfile?.partnerId;

  // Local state for partner's in-progress stroke and committed strokes
  const [partnerCurrentStroke, setPartnerCurrentStroke] = useState(null);
  const [isPartnerDrawing, setIsPartnerDrawingLocal] = useState(false);

  // Refs for batching outgoing points
  const pendingPointsRef = useRef([]);
  const batchTimerRef = useRef(null);
  const currentStrokeRef = useRef(null);
  const subscribersRef = useRef([]);

  /**
   * Returns the RTDB reference for a user's live canvas node.
   */
  const getCanvasRef = useCallback(
    (userId) => {
      if (!coupleId || !userId) return null;
      return database().ref(
        `${REALTIME_PATHS.LIVE_CANVAS}/${coupleId}/${userId}`,
      );
    },
    [coupleId],
  );

  /**
   * Flush any pending batched points to Firebase.
   */
  const flushPendingPoints = useCallback(() => {
    const canvasRef = getCanvasRef(myUserId);
    if (!canvasRef || pendingPointsRef.current.length === 0) return;

    const pointsToSend = pendingPointsRef.current.splice(
      0,
      MAX_STROKES_PER_BATCH,
    );

    canvasRef.child('currentStroke/points').transaction((existing) => {
      const merged = existing || [];
      return [...merged, ...pointsToSend];
    });
  }, [getCanvasRef, myUserId]);

  /**
   * Begin a new stroke. Writes initial stroke metadata to RTDB and
   * starts the batching interval timer.
   */
  const startDrawing = useCallback(
    (point, strokeOptions = {}) => {
      const canvasRef = getCanvasRef(myUserId);
      if (!canvasRef) return;

      const stroke = {
        id: `${myUserId}_${Date.now()}`,
        color: strokeOptions.color || '#000000',
        width: strokeOptions.width || 5,
        opacity: strokeOptions.opacity || 1,
        tool: strokeOptions.tool || 'brush',
        points: [point],
        startedAt: database.ServerValue.TIMESTAMP,
      };

      currentStrokeRef.current = stroke;
      pendingPointsRef.current = [];

      // Write the initial stroke to RTDB
      canvasRef.child('currentStroke').set(stroke);
      canvasRef.child('isDrawing').set(true);

      // Start the batching interval
      if (batchTimerRef.current) {
        clearInterval(batchTimerRef.current);
      }
      batchTimerRef.current = setInterval(
        flushPendingPoints,
        CANVAS_SYNC_INTERVAL,
      );
    },
    [getCanvasRef, myUserId, flushPendingPoints],
  );

  /**
   * Add a point to the in-progress stroke. Points are collected locally
   * and flushed to Firebase in batches to reduce write frequency.
   */
  const addPoint = useCallback(
    (point) => {
      if (!currentStrokeRef.current) return;
      pendingPointsRef.current.push(point);
    },
    [],
  );

  /**
   * Finish the current stroke. Flushes remaining points, moves the
   * stroke from currentStroke into the committed strokes array, and
   * clears the in-progress node.
   */
  const endStroke = useCallback(() => {
    const canvasRef = getCanvasRef(myUserId);
    if (!canvasRef || !currentStrokeRef.current) return;

    // Stop the batching timer
    if (batchTimerRef.current) {
      clearInterval(batchTimerRef.current);
      batchTimerRef.current = null;
    }

    // Flush any remaining buffered points
    flushPendingPoints();

    const completedStroke = {
      ...currentStrokeRef.current,
      completedAt: database.ServerValue.TIMESTAMP,
    };

    // Commit the stroke and clear the current stroke node atomically
    const updates = {};
    updates['currentStroke'] = null;
    updates['isDrawing'] = false;
    updates[`strokes/${completedStroke.id}`] = completedStroke;
    canvasRef.update(updates);

    currentStrokeRef.current = null;
    pendingPointsRef.current = [];
  }, [getCanvasRef, myUserId, flushPendingPoints]);

  /**
   * Clear the entire canvas for both users. Removes all strokes and
   * the in-progress stroke from RTDB.
   */
  const clearCanvas = useCallback(() => {
    const myCanvasRef = getCanvasRef(myUserId);
    if (myCanvasRef) {
      myCanvasRef.set(null);
    }

    // Also clear partner strokes from local Redux state
    dispatch(setPartnerStrokes([]));
    dispatch(setIsPartnerDrawing(false));
    setPartnerCurrentStroke(null);
    setIsPartnerDrawingLocal(false);
    currentStrokeRef.current = null;
    pendingPointsRef.current = [];

    if (batchTimerRef.current) {
      clearInterval(batchTimerRef.current);
      batchTimerRef.current = null;
    }
  }, [getCanvasRef, myUserId, dispatch]);

  /**
   * Subscribe to partner's drawing data in RTDB.
   */
  useEffect(() => {
    if (!coupleId || !partnerId) return;

    const partnerCanvasRef = getCanvasRef(partnerId);
    if (!partnerCanvasRef) return;

    // Listen for partner's committed strokes
    const strokesListener = partnerCanvasRef
      .child('strokes')
      .on('child_added', (snapshot) => {
        const stroke = snapshot.val();
        if (stroke) {
          dispatch(addPartnerStroke(stroke));
        }
      });

    // Listen for partner's in-progress current stroke
    const currentStrokeListener = partnerCanvasRef
      .child('currentStroke')
      .on('value', (snapshot) => {
        const strokeData = snapshot.val();
        setPartnerCurrentStroke(strokeData || null);
      });

    // Listen for partner's isDrawing flag
    const isDrawingListener = partnerCanvasRef
      .child('isDrawing')
      .on('value', (snapshot) => {
        const drawing = snapshot.val() || false;
        setIsPartnerDrawingLocal(drawing);
        dispatch(setIsPartnerDrawing(drawing));
      });

    // Keep references so we can unsubscribe
    subscribersRef.current = [
      { ref: partnerCanvasRef.child('strokes'), event: 'child_added', listener: strokesListener },
      { ref: partnerCanvasRef.child('currentStroke'), event: 'value', listener: currentStrokeListener },
      { ref: partnerCanvasRef.child('isDrawing'), event: 'value', listener: isDrawingListener },
    ];

    // Load existing committed strokes once on mount
    partnerCanvasRef
      .child('strokes')
      .once('value')
      .then((snapshot) => {
        const data = snapshot.val();
        if (data) {
          const strokesArray = Object.values(data);
          dispatch(setPartnerStrokes(strokesArray));
        }
      });

    return () => {
      // Unsubscribe all listeners
      subscribersRef.current.forEach(({ ref, event, listener }) => {
        ref.off(event, listener);
      });
      subscribersRef.current = [];

      // Clear the batching timer
      if (batchTimerRef.current) {
        clearInterval(batchTimerRef.current);
        batchTimerRef.current = null;
      }
    };
  }, [coupleId, partnerId, getCanvasRef, dispatch]);

  /**
   * Cleanup own canvas data when the hook unmounts (component leaves).
   */
  useEffect(() => {
    return () => {
      const canvasRef = getCanvasRef(myUserId);
      if (canvasRef) {
        canvasRef.child('currentStroke').set(null);
        canvasRef.child('isDrawing').set(false);
      }

      if (batchTimerRef.current) {
        clearInterval(batchTimerRef.current);
        batchTimerRef.current = null;
      }
    };
  }, [getCanvasRef, myUserId]);

  return {
    startDrawing,
    addPoint,
    endStroke,
    partnerStrokes: useSelector(
      (state) => state.drawing.partnerStrokes,
    ),
    partnerCurrentStroke,
    isPartnerDrawing,
    clearCanvas,
  };
};

export default useDrawingSync;
