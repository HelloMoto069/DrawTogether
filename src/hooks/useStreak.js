import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import firestore from '@react-native-firebase/firestore';
import { selectUser, selectUserProfile } from '../store/slices/authSlice';
import {
  selectCoupleData,
  updateStreak as updateStreakAction,
} from '../store/slices/coupleSlice';
import { FIRESTORE_COLLECTIONS } from '../utils/constants';
import {
  hasPlayedToday as checkPlayedToday,
  calculateStreak,
  getStreakMilestone,
} from '../utils/dateUtils';

/**
 * useStreak - Streak calculation hook.
 *
 * Reads the couple's streak from the Firestore couples collection,
 * checks whether the pair has played today, detects milestone streaks,
 * and keeps the Redux store in sync.
 */
const useStreak = () => {
  const dispatch = useDispatch();

  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);

  const coupleId = coupleData?.id || userProfile?.coupleId;

  const [streak, setStreak] = useState(0);
  const [hasPlayedToday, setHasPlayedToday] = useState(false);
  const [milestone, setMilestone] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const unsubscribeRef = useRef(null);

  /**
   * Process raw couple document data to derive streak state.
   */
  const processStreakData = useCallback(
    (data) => {
      if (!data) {
        setStreak(0);
        setHasPlayedToday(false);
        setMilestone(null);
        return;
      }

      const lastPlayedAt = data.lastPlayedAt?.toDate?.()
        ? data.lastPlayedAt.toDate().toISOString()
        : data.lastPlayedAt || null;

      const rawStreak = data.streak || 0;
      const computedStreak = calculateStreak(lastPlayedAt, rawStreak);
      const playedToday = checkPlayedToday(lastPlayedAt);
      const currentMilestone = getStreakMilestone(computedStreak);

      setStreak(computedStreak);
      setHasPlayedToday(playedToday);
      setMilestone(currentMilestone);

      // Keep Redux in sync
      dispatch(updateStreakAction(computedStreak));
    },
    [dispatch],
  );

  /**
   * Set up a real-time Firestore listener on the couple document so
   * the streak updates instantly when either partner completes a drawing.
   */
  useEffect(() => {
    if (!coupleId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = firestore()
      .collection(FIRESTORE_COLLECTIONS.COUPLES)
      .doc(coupleId)
      .onSnapshot(
        (doc) => {
          if (doc.exists) {
            processStreakData(doc.data());
          } else {
            setStreak(0);
            setHasPlayedToday(false);
            setMilestone(null);
          }
          setIsLoading(false);
        },
        (err) => {
          console.warn('[useStreak] Snapshot error:', err.message);
          setError(err.message);
          setIsLoading(false);
        },
      );

    unsubscribeRef.current = unsubscribe;

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [coupleId, processStreakData]);

  /**
   * Manually refresh streak data by reading the document once.
   * Useful after a drawing is saved and the caller wants an
   * immediate re-check without waiting for the snapshot.
   */
  const refreshStreak = useCallback(async () => {
    if (!coupleId) return;

    setIsLoading(true);
    setError(null);

    try {
      const doc = await firestore()
        .collection(FIRESTORE_COLLECTIONS.COUPLES)
        .doc(coupleId)
        .get();

      if (doc.exists) {
        processStreakData(doc.data());
      }
    } catch (err) {
      console.warn('[useStreak] Refresh error:', err.message);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [coupleId, processStreakData]);

  return {
    streak,
    hasPlayedToday,
    milestone,
    isLoading,
    error,
    refreshStreak,
  };
};

export default useStreak;
