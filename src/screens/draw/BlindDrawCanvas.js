import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import ViewShot, { captureRef } from 'react-native-view-shot';
import firestore from '@react-native-firebase/firestore';
import DrawingCanvas from '../../components/canvas/DrawingCanvas';
import ToolBar from '../../components/canvas/ToolBar';
import ColorPicker from '../../components/canvas/ColorPicker';
import {
  setCurrentTool,
  setCurrentColor,
  setBrushSize,
  setBrushOpacity,
  addStroke,
  undoStroke,
  redoStroke,
  clearCanvas as clearCanvasAction,
  selectStrokes,
  selectCurrentTool,
  selectCurrentColor,
  selectBrushSize,
  selectIsSaving,
  resetDrawingState,
} from '../../store/slices/drawingSlice';
import { selectCoupleData } from '../../store/slices/coupleSlice';
import { selectUser, selectUserProfile } from '../../store/slices/authSlice';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN, DRAWING } from '../../theme';
import { DRAWING_MODES, FIRESTORE_COLLECTIONS } from '../../utils/constants';

const CANVAS_WIDTH = SCREEN.width;
const CANVAS_HEIGHT = SCREEN.height * 0.50;

/**
 * WaitingOverlay - Shown when the current user has finished drawing
 * and is waiting for the partner to finish.
 */
const WaitingOverlay = React.memo(({ partnerName }) => {
  const dotScale1 = useSharedValue(1);
  const dotScale2 = useSharedValue(1);
  const dotScale3 = useSharedValue(1);

  useEffect(() => {
    dotScale1.value = withRepeat(
      withSequence(
        withTiming(1.4, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );

    const timeout1 = setTimeout(() => {
      dotScale2.value = withRepeat(
        withSequence(
          withTiming(1.4, { duration: 400, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    }, 150);

    const timeout2 = setTimeout(() => {
      dotScale3.value = withRepeat(
        withSequence(
          withTiming(1.4, { duration: 400, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    }, 300);

    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [dotScale1, dotScale2, dotScale3]);

  const dot1Style = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale1.value }],
  }));
  const dot2Style = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale2.value }],
  }));
  const dot3Style = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale3.value }],
  }));

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.waitingOverlay}>
      <View style={styles.waitingContent}>
        <Text style={styles.waitingEmoji}>{'\u2705'}</Text>
        <Text style={styles.waitingTitle}>You're Done!</Text>
        <Text style={styles.waitingSubtitle}>
          Waiting for {partnerName} to finish drawing...
        </Text>

        <View style={styles.waitingDots}>
          <Animated.View style={[styles.waitingDot, dot1Style]} />
          <Animated.View style={[styles.waitingDot, styles.waitingDotMiddle, dot2Style]} />
          <Animated.View style={[styles.waitingDot, dot3Style]} />
        </View>

        <Text style={styles.waitingHint}>
          The big reveal is coming soon!
        </Text>
      </View>
    </Animated.View>
  );
});

WaitingOverlay.displayName = 'WaitingOverlay';

/**
 * StatusBadge - Shows the completion status of a specific partner.
 */
const StatusBadge = React.memo(({ label, isDone }) => (
  <View style={[styles.statusBadge, isDone && styles.statusBadgeDone]}>
    <Icon
      name={isDone ? 'checkmark-circle' : 'ellipsis-horizontal-circle-outline'}
      size={16}
      color={isDone ? COLORS.success : COLORS.grey400}
    />
    <Text style={[styles.statusBadgeText, isDone && styles.statusBadgeTextDone]}>
      {label}
    </Text>
    <Text style={[styles.statusState, isDone && styles.statusStateDone]}>
      {isDone ? 'Done' : 'Drawing...'}
    </Text>
  </View>
));

StatusBadge.displayName = 'StatusBadge';

/**
 * BlindDrawCanvas - Drawing screen for Blind Mode.
 *
 * Each partner draws on their own canvas without seeing the other's work.
 * Shows prompt prominently, tracks elapsed time, and manages the "done"
 * state via Firestore. When both partners are done, navigates to the
 * BlindRevealScreen.
 */
const BlindDrawCanvas = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const mode = DRAWING_MODES.BLIND;
  const promptText = route?.params?.prompt || null;
  const partnerName = route?.params?.partnerName || 'Partner';

  // Redux state
  const strokes = useSelector(selectStrokes);
  const currentTool = useSelector(selectCurrentTool);
  const currentColor = useSelector(selectCurrentColor);
  const brushSize = useSelector(selectBrushSize);
  const isSaving = useSelector(selectIsSaving);
  const coupleData = useSelector(selectCoupleData);
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);

  // Local state
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBrushSettings, setShowBrushSettings] = useState(false);
  const [brushOpacity, setBrushOpacityLocal] = useState(1);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [myDone, setMyDone] = useState(false);
  const [partnerDone, setPartnerDone] = useState(false);
  const [isSavingLocal, setIsSavingLocal] = useState(false);

  // Refs
  const viewShotRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(Date.now());
  const sessionIdRef = useRef(`blind_${Date.now()}`);
  const unsubscribeRef = useRef(null);

  const myUserId = user?.uid;
  const coupleId = coupleData?.id || userProfile?.coupleId;
  const partnerId = userProfile?.partnerId;

  /**
   * Start the elapsed timer.
   */
  useEffect(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      if (!myDone) {
        setElapsedTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [myDone]);

  /**
   * Create the blind draw session document in Firestore and listen for
   * partner's completion status.
   */
  useEffect(() => {
    if (!coupleId || !myUserId) return;

    const sessionRef = firestore()
      .collection(FIRESTORE_COLLECTIONS.COUPLES)
      .doc(coupleId)
      .collection('blindSessions')
      .doc('current');

    // Initialize or update session
    sessionRef.set(
      {
        [`${myUserId}_done`]: false,
        [`${myUserId}_startedAt`]: firestore.FieldValue.serverTimestamp(),
        prompt: promptText,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    // Subscribe to session changes
    unsubscribeRef.current = sessionRef.onSnapshot((snapshot) => {
      if (snapshot.exists) {
        const data = snapshot.data();
        const partnerIsDone = data?.[`${partnerId}_done`] === true;
        const myIsDone = data?.[`${myUserId}_done`] === true;

        setPartnerDone(partnerIsDone);

        // If both partners are done, navigate to reveal
        if (myIsDone && partnerIsDone) {
          const myImageUrl = data?.[`${myUserId}_imageUrl`] || '';
          const partnerImageUrl = data?.[`${partnerId}_imageUrl`] || '';

          navigation.replace('BlindReveal', {
            myImageUrl,
            partnerImageUrl,
            prompt: promptText,
            partnerName,
            myTimeSpent: elapsedTime,
          });
        }
      }
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [coupleId, myUserId, partnerId, promptText, navigation, partnerName, elapsedTime]);

  /**
   * Cleanup drawing state on unmount.
   */
  useEffect(() => {
    return () => {
      dispatch(resetDrawingState());
    };
  }, [dispatch]);

  /**
   * Format elapsed time as MM:SS.
   */
  const formattedTime = useMemo(() => {
    const mins = Math.floor(elapsedTime / 60);
    const secs = elapsedTime % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, [elapsedTime]);

  /**
   * Handle stroke end -- add to local Redux only (no partner sync in blind mode).
   */
  const handleStrokeEnd = useCallback(
    (stroke) => {
      dispatch(addStroke(stroke));
    },
    [dispatch],
  );

  const handleToolSelect = useCallback(
    (toolId) => {
      dispatch(setCurrentTool(toolId));
      setShowColorPicker(false);
      setShowBrushSettings(false);
    },
    [dispatch],
  );

  const handleColorSelect = useCallback(
    (color) => {
      dispatch(setCurrentColor(color));
    },
    [dispatch],
  );

  const handleBrushSizeChange = useCallback(
    (size) => {
      dispatch(setBrushSize(size));
    },
    [dispatch],
  );

  const handleOpacityChange = useCallback(
    (opacity) => {
      setBrushOpacityLocal(opacity);
      dispatch(setBrushOpacity(opacity));
    },
    [dispatch],
  );

  const handleUndo = useCallback(() => {
    dispatch(undoStroke());
  }, [dispatch]);

  const handleRedo = useCallback(() => {
    dispatch(redoStroke());
  }, [dispatch]);

  const handleClear = useCallback(() => {
    Alert.alert(
      'Clear Canvas',
      'Are you sure you want to clear the entire canvas?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => dispatch(clearCanvasAction()),
        },
      ],
    );
  }, [dispatch]);

  const toggleColorPicker = useCallback(() => {
    setShowColorPicker((prev) => !prev);
    setShowBrushSettings(false);
  }, []);

  const toggleBrushSettings = useCallback(() => {
    setShowBrushSettings((prev) => !prev);
    setShowColorPicker(false);
  }, []);

  /**
   * Mark the current user as "done". Capture the canvas, upload to
   * Firebase Storage, and update the blind session doc.
   */
  const handleImDone = useCallback(async () => {
    if (isSavingLocal || myDone) return;

    Alert.alert(
      "Finished Drawing?",
      "Once you're done, you won't be able to edit your drawing. Ready to submit?",
      [
        { text: 'Keep Drawing', style: 'cancel' },
        {
          text: "I'm Done!",
          onPress: async () => {
            setIsSavingLocal(true);

            try {
              const uri = await captureRef(viewShotRef, {
                format: 'png',
                quality: 1,
                result: 'tmpfile',
              });

              // Upload the image
              const storage = require('@react-native-firebase/storage').default;
              const storagePath = `drawings/${coupleId}/blind_${myUserId}_${Date.now()}.png`;
              const reference = storage().ref(storagePath);
              await reference.putFile(uri);
              const imageUrl = await reference.getDownloadURL();

              // Update the session document
              const sessionRef = firestore()
                .collection(FIRESTORE_COLLECTIONS.COUPLES)
                .doc(coupleId)
                .collection('blindSessions')
                .doc('current');

              await sessionRef.update({
                [`${myUserId}_done`]: true,
                [`${myUserId}_imageUrl`]: imageUrl,
                [`${myUserId}_completedAt`]: firestore.FieldValue.serverTimestamp(),
                [`${myUserId}_timeSpent`]: elapsedTime,
              });

              setMyDone(true);
            } catch (error) {
              Alert.alert('Error', 'Failed to save your drawing. Please try again.');
            } finally {
              setIsSavingLocal(false);
            }
          },
        },
      ],
    );
  }, [isSavingLocal, myDone, coupleId, myUserId, elapsedTime]);

  /**
   * Navigate back with confirmation.
   */
  const handleBack = useCallback(() => {
    if (strokes.length > 0 || myDone) {
      Alert.alert(
        'Leave Drawing?',
        'Your drawing will be lost if you leave now.',
        [
          { text: 'Stay', style: 'cancel' },
          {
            text: 'Leave',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } else {
      navigation.goBack();
    }
  }, [strokes, myDone, navigation]);

  const undoCount = useSelector((state) => state.drawing.undoStack.length);
  const redoCount = useSelector((state) => state.drawing.redoStack.length);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={22} color={COLORS.grey800} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <View style={styles.blindBadge}>
            <Text style={styles.blindBadgeEmoji}>{'\uD83D\uDE48'}</Text>
            <Text style={styles.blindBadgeText}>Blind Mode</Text>
          </View>
        </View>

        <View style={styles.timerBadge}>
          <Icon name="time-outline" size={14} color={COLORS.grey600} />
          <Text style={styles.timerText}>{formattedTime}</Text>
        </View>
      </View>

      {/* Prompt Banner */}
      {promptText && (
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.promptBanner}>
          <LinearGradient
            colors={COLORS.gradient.ocean}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.promptBannerGradient}
          >
            <Icon name="sparkles" size={16} color={COLORS.white} />
            <Text style={styles.promptBannerText} numberOfLines={2}>{promptText}</Text>
          </LinearGradient>
        </Animated.View>
      )}

      {/* Status Indicators */}
      <View style={styles.statusRow}>
        <StatusBadge label="You" isDone={myDone} />
        <StatusBadge label={partnerName} isDone={partnerDone} />
      </View>

      {/* Canvas Area */}
      <View style={styles.canvasContainer}>
        <ViewShot ref={viewShotRef} style={styles.viewShot} options={{ format: 'png', quality: 1 }}>
          <DrawingCanvas
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            strokes={strokes}
            partnerStrokes={[]}
            currentTool={currentTool}
            currentColor={currentColor}
            brushSize={brushSize}
            brushOpacity={brushOpacity}
            onStrokeStart={() => {}}
            onStrokeUpdate={() => {}}
            onStrokeEnd={handleStrokeEnd}
            editable={!myDone}
            showPartnerCursor={false}
          />
        </ViewShot>

        {/* Waiting Overlay (when done) */}
        {myDone && <WaitingOverlay partnerName={partnerName} />}
      </View>

      {/* Bottom Controls */}
      {!myDone && (
        <Animated.View
          entering={FadeIn.duration(300)}
          exiting={FadeOut.duration(200)}
          style={[styles.bottomControls, { paddingBottom: insets.bottom + SPACING.sm }]}
        >
          {/* Undo/Redo + Done */}
          <View style={styles.actionsRow}>
            <View style={styles.undoRedoGroup}>
              <TouchableOpacity
                style={[styles.actionBtn, undoCount === 0 && styles.actionBtnDisabled]}
                onPress={handleUndo}
                disabled={undoCount === 0}
                activeOpacity={0.7}
              >
                <Icon name="arrow-undo" size={20} color={undoCount > 0 ? COLORS.grey800 : COLORS.grey400} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, redoCount === 0 && styles.actionBtnDisabled]}
                onPress={handleRedo}
                disabled={redoCount === 0}
                activeOpacity={0.7}
              >
                <Icon name="arrow-redo" size={20} color={redoCount > 0 ? COLORS.grey800 : COLORS.grey400} />
              </TouchableOpacity>
            </View>

            <View style={styles.mainActions}>
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={handleClear}
                activeOpacity={0.7}
              >
                <Icon name="trash-outline" size={18} color={COLORS.error} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.imDoneBtn}
                onPress={handleImDone}
                disabled={isSavingLocal}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={COLORS.gradient.ocean}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.imDoneBtnGradient}
                >
                  {isSavingLocal ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <>
                      <Icon name="hand-right-outline" size={18} color={COLORS.white} />
                      <Text style={styles.imDoneBtnText}>I'm Done!</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>

          {/* Color + Brush quick controls */}
          <View style={styles.quickControls}>
            <TouchableOpacity
              style={[styles.colorToggle, showColorPicker && styles.colorToggleActive]}
              onPress={toggleColorPicker}
              activeOpacity={0.7}
            >
              <View style={[styles.colorPreview, { backgroundColor: currentColor }]} />
              <Icon
                name={showColorPicker ? 'chevron-down' : 'chevron-up'}
                size={14}
                color={COLORS.grey600}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.brushToggle, showBrushSettings && styles.brushToggleActive]}
              onPress={toggleBrushSettings}
              activeOpacity={0.7}
            >
              <View style={styles.brushSizeIndicator}>
                <View
                  style={{
                    width: Math.max(4, Math.min(16, brushSize)),
                    height: Math.max(4, Math.min(16, brushSize)),
                    borderRadius: Math.max(2, Math.min(8, brushSize / 2)),
                    backgroundColor: currentColor,
                  }}
                />
              </View>
              <Text style={styles.brushSizeLabel}>{Math.round(brushSize)}px</Text>
            </TouchableOpacity>
          </View>

          {/* ToolBar */}
          <ToolBar activeTool={currentTool} onToolSelect={handleToolSelect} />

          {/* Expandable panels */}
          {showColorPicker && (
            <Animated.View entering={SlideInDown.duration(300)} exiting={SlideOutDown.duration(200)} style={styles.panelContainer}>
              <ColorPicker
                selectedColor={currentColor}
                opacity={brushOpacity}
                onColorSelect={handleColorSelect}
                onOpacityChange={handleOpacityChange}
              />
            </Animated.View>
          )}

          {showBrushSettings && (
            <Animated.View entering={SlideInDown.duration(300)} exiting={SlideOutDown.duration(200)} style={styles.brushSliderContainer}>
              <View style={styles.brushSliderHeader}>
                <Text style={styles.brushSliderLabel}>Brush Size</Text>
                <Text style={styles.brushSliderValue}>{Math.round(brushSize)}px</Text>
              </View>
              <View style={styles.brushSliderRow}>
                <TouchableOpacity
                  style={styles.brushSliderBtn}
                  onPress={() => handleBrushSizeChange(Math.max(DRAWING.minBrushSize, brushSize - 1))}
                  activeOpacity={0.7}
                >
                  <Icon name="remove" size={18} color={COLORS.grey700} />
                </TouchableOpacity>
                <View style={styles.brushSliderTrack}>
                  <View
                    style={[
                      styles.brushSliderFill,
                      {
                        width: `${((brushSize - DRAWING.minBrushSize) / (DRAWING.maxBrushSize - DRAWING.minBrushSize)) * 100}%`,
                        backgroundColor: currentColor,
                      },
                    ]}
                  />
                </View>
                <TouchableOpacity
                  style={styles.brushSliderBtn}
                  onPress={() => handleBrushSizeChange(Math.min(DRAWING.maxBrushSize, brushSize + 1))}
                  activeOpacity={0.7}
                >
                  <Icon name="add" size={18} color={COLORS.grey700} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grey100,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  blindBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#667eea' + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  blindBadgeEmoji: {
    fontSize: 16,
  },
  blindBadgeText: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.sm,
    color: '#667eea',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grey50,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  timerText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.grey700,
  },

  /* Prompt banner */
  promptBanner: {
    marginHorizontal: SPACING.base,
    marginTop: SPACING.sm,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  promptBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  promptBannerText: {
    flex: 1,
    fontFamily: FONTS.fun.bold,
    fontSize: SIZES.base,
    color: COLORS.white,
    lineHeight: 22,
  },

  /* Status row */
  statusRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  statusBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grey50,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },
  statusBadgeDone: {
    backgroundColor: COLORS.success + '10',
    borderColor: COLORS.success + '30',
  },
  statusBadgeText: {
    flex: 1,
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.grey600,
  },
  statusBadgeTextDone: {
    color: COLORS.success,
  },
  statusState: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.grey400,
  },
  statusStateDone: {
    color: COLORS.success,
  },

  /* Canvas */
  canvasContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: COLORS.white,
  },
  viewShot: {
    flex: 1,
  },

  /* Waiting overlay */
  waitingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  waitingContent: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
  },
  waitingEmoji: {
    fontSize: 64,
    marginBottom: SPACING.base,
  },
  waitingTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xxl,
    color: COLORS.text.light,
    marginBottom: SPACING.sm,
  },
  waitingSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
    lineHeight: 22,
  },
  waitingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  waitingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.purple,
  },
  waitingDotMiddle: {
    backgroundColor: COLORS.secondary,
  },
  waitingHint: {
    fontFamily: FONTS.fun.medium,
    fontSize: SIZES.md,
    color: COLORS.purple,
    textAlign: 'center',
  },

  /* Bottom Controls */
  bottomControls: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.grey100,
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  undoRedoGroup: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnDisabled: {
    opacity: 0.5,
  },
  mainActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  clearBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.error + '10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imDoneBtn: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    ...SHADOWS.colored('#667eea'),
  },
  imDoneBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
  },
  imDoneBtnText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.white,
  },
  quickControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  colorToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grey50,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },
  colorToggleActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '08',
  },
  colorPreview: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.grey200,
  },
  brushToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grey50,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },
  brushToggleActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '08',
  },
  brushSizeIndicator: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brushSizeLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.grey600,
  },
  panelContainer: {
    marginTop: SPACING.sm,
  },

  /* Brush slider */
  brushSliderContainer: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginTop: SPACING.sm,
    ...SHADOWS.md,
  },
  brushSliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  brushSliderLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.text.light,
  },
  brushSliderValue: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },
  brushSliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brushSliderBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brushSliderTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.grey200,
    overflow: 'hidden',
  },
  brushSliderFill: {
    height: '100%',
    borderRadius: 3,
  },
});

export default BlindDrawCanvas;
