import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import firestore from '@react-native-firebase/firestore';
import { selectCoupleData } from '../store/slices/coupleSlice';
import {
  FIRESTORE_COLLECTIONS,
  DAILY_PROMPTS_FALLBACK,
} from '../utils/constants';
import { getTodayKey, getHoursRemaining } from '../utils/dateUtils';

/**
 * useDailyPrompt - Fetch today's drawing prompt hook.
 *
 * Initialises with a deterministic local fallback so the card is never
 * stuck in a "loading" state, then attempts to upgrade from Firestore.
 */
const useDailyPrompt = () => {
  const coupleData = useSelector(selectCoupleData);

  /**
   * Pick a deterministic fallback prompt based on the day of year so
   * the same fallback shows for both partners on a given day.
   */
  const getFallbackPrompt = useCallback(() => {
    const todayKey = getTodayKey();
    const hash = todayKey
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = hash % DAILY_PROMPTS_FALLBACK.length;
    return DAILY_PROMPTS_FALLBACK[index];
  }, []);

  // Initialise with fallback immediately so the card always renders a prompt
  const fallback = getFallbackPrompt();

  const [prompt, setPrompt] = useState(fallback.text);
  const [category, setCategory] = useState(fallback.category);
  const [difficulty, setDifficulty] = useState(fallback.difficulty);
  const [hoursRemaining, setHoursRemaining] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const timerRef = useRef(null);

  /**
   * Try to fetch the prompt for today from Firestore.
   * If a server prompt exists it overrides the fallback; otherwise
   * the fallback that is already displayed stays untouched.
   */
  const fetchPrompt = useCallback(async () => {
    try {
      const todayKey = getTodayKey();
      const doc = await firestore()
        .collection(FIRESTORE_COLLECTIONS.DAILY_PROMPTS)
        .doc(todayKey)
        .get();

      if (doc.exists) {
        const data = doc.data();
        setPrompt(data.text || data.prompt || fallback.text);
        setCategory(data.category || fallback.category);
        setDifficulty(data.difficulty || fallback.difficulty);
      }
      // No doc → fallback is already showing
    } catch (err) {
      console.warn('[useDailyPrompt] Firestore error:', err.message);
      setError(err.message);
      // Fallback is already showing — no action needed
    }
  }, [fallback]);

  /**
   * Update the hoursRemaining countdown.
   */
  const updateTimeRemaining = useCallback(() => {
    const remaining = getHoursRemaining();
    setHoursRemaining(remaining);
  }, []);

  /**
   * Fetch the prompt on mount and whenever the couple changes.
   */
  useEffect(() => {
    fetchPrompt();
  }, [fetchPrompt, coupleData?.id]);

  /**
   * Start a one-minute interval to keep the countdown up to date.
   */
  useEffect(() => {
    updateTimeRemaining();

    timerRef.current = setInterval(updateTimeRemaining, 60 * 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [updateTimeRemaining]);

  return {
    prompt,
    category,
    difficulty,
    hoursRemaining,
    isLoading,
    error,
    refetch: fetchPrompt,
  };
};

export default useDailyPrompt;
