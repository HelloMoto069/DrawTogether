import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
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
  selectPartnerStrokes,
  selectCurrentTool,
  selectCurrentColor,
  selectBrushSize,
  selectIsSaving,
  saveDrawing,
  resetDrawingState,
} from '../../store/slices/drawingSlice';
import { selectCoupleData } from '../../store/slices/coupleSlice';
import { selectUserProfile } from '../../store/slices/authSlice';
import useDrawingSync from '../../hooks/useDrawingSync';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN, DRAWING } from '../../theme';
import { DRAWING_MODES } from '../../utils/constants';

const CANVAS_WIDTH = SCREEN.width;
const CANVAS_HEIGHT = SCREEN.height * 0.55;

/**
 * PartnerCursor - Animated indicator showing where the partner is drawing.
 */
const PartnerCursor = React.memo(({ stroke, isDrawing }) => {
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (isDrawing) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.3, { duration: 600, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 200 });
    }
  }, [isDrawing, pulseScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  if (!stroke || !stroke.points || stroke.points.length === 0) return null;

  const lastPoint = stroke.points[stroke.points.length - 1];
  if (!lastPoint) return null;

  return (
    <Animated.View
      style={[
        styles.partnerCursor,
        animatedStyle,
        {
          left: lastPoint.x - 12,
          top: lastPoint.y - 12,
        },
      ]}
    >
      <View style={styles.partnerCursorInner} />
      <Text style={styles.partnerCursorLabel}>Partner</Text>
    </Animated.View>
  );
});

PartnerCursor.displayName = 'PartnerCursor';

/**
 * BrushSizeSlider - Custom slider for adjusting brush size.
 */
const BrushSizeSlider = React.memo(({ value, onValueChange, color }) => {
  const displaySize = Math.round(value);

  return (
    <Animated.View entering={SlideInDown.duration(300)} exiting={SlideOutDown.duration(200)} style={styles.brushSliderContainer}>
      <View style={styles.brushSliderHeader}>
        <Text style={styles.brushSliderLabel}>Brush Size</Text>
        <Text style={styles.brushSliderValue}>{displaySize}px</Text>
      </View>
      <View style={styles.brushSliderRow}>
        <TouchableOpacity
          style={styles.brushSliderBtn}
          onPress={() => onValueChange(Math.max(DRAWING.minBrushSize, value - 1))}
          activeOpacity={0.7}
        >
          <Icon name="remove" size={18} color={COLORS.grey700} />
        </TouchableOpacity>

        <View style={styles.brushSliderTrack}>
          <View
            style={[
              styles.brushSliderFill,
              {
                width: `${((value - DRAWING.minBrushSize) / (DRAWING.maxBrushSize - DRAWING.minBrushSize)) * 100}%`,
                backgroundColor: color,
              },
            ]}
          />
        </View>

        <TouchableOpacity
          style={styles.brushSliderBtn}
          onPress={() => onValueChange(Math.min(DRAWING.maxBrushSize, value + 1))}
          activeOpacity={0.7}
        >
          <Icon name="add" size={18} color={COLORS.grey700} />
        </TouchableOpacity>
      </View>

      {/* Preview circle */}
      <View style={styles.brushPreviewRow}>
        <View
          style={[
            styles.brushPreviewCircle,
            {
              width: Math.max(4, displaySize),
              height: Math.max(4, displaySize),
              borderRadius: Math.max(2, displaySize / 2),
              backgroundColor: color,
            },
          ]}
        />
      </View>
    </Animated.View>
  );
});

BrushSizeSlider.displayName = 'BrushSizeSlider';

/**
 * CollaborativeCanvas - Full-screen drawing experience for collaborative mode.
 *
 * Provides a canvas with real-time sync, tool/color selection, brush size
 * adjustment, undo/redo, partner cursor indicator, and save functionality.
 */
const CollaborativeCanvas = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const mode = route?.params?.mode || DRAWING_MODES.COLLABORATIVE;
  const promptText = route?.params?.prompt || null;
  const partnerName = route?.params?.partnerName || 'Partner';

  // Redux state
  const strokes = useSelector(selectStrokes);
  const partnerStrokes = useSelector(selectPartnerStrokes);
  const currentTool = useSelector(selectCurrentTool);
  const currentColor = useSelector(selectCurrentColor);
  const brushSize = useSelector(selectBrushSize);
  const isSaving = useSelector(selectIsSaving);
  const coupleData = useSelector(selectCoupleData);
  const userProfile = useSelector(selectUserProfile);

  // Drawing sync hook
  const {
    startDrawing: syncStartDrawing,
    addPoint: syncAddPoint,
    endStroke: syncEndStroke,
    partnerCurrentStroke,
    isPartnerDrawing,
    clearCanvas: syncClearCanvas,
  } = useDrawingSync();

  // Local state
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBrushSettings, setShowBrushSettings] = useState(false);
  const [brushOpacity, setBrushOpacityLocal] = useState(1);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Refs
  const canvasRef = useRef(null);
  const viewShotRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  /**
   * Start elapsed timer on mount.
   */
  useEffect(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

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
   * Handle stroke start - sync with Firebase.
   */
  const handleStrokeStart = useCallback(
    (point, options) => {
      syncStartDrawing(point, {
        color: options.color,
        width: options.width,
        opacity: options.opacity,
        tool: options.tool,
      });
    },
    [syncStartDrawing],
  );

  /**
   * Handle stroke update - add point to sync batch.
   */
  const handleStrokeUpdate = useCallback(
    (point) => {
      syncAddPoint(point);
    },
    [syncAddPoint],
  );

  /**
   * Handle stroke end - commit to Redux and Firebase.
   */
  const handleStrokeEnd = useCallback(
    (stroke) => {
      dispatch(addStroke(stroke));
      syncEndStroke();
    },
    [dispatch, syncEndStroke],
  );

  /**
   * Select a drawing tool.
   */
  const handleToolSelect = useCallback(
    (toolId) => {
      dispatch(setCurrentTool(toolId));
      setShowColorPicker(false);
      setShowBrushSettings(false);
    },
    [dispatch],
  );

  /**
   * Select a color.
   */
  const handleColorSelect = useCallback(
    (color) => {
      dispatch(setCurrentColor(color));
    },
    [dispatch],
  );

  /**
   * Change brush size.
   */
  const handleBrushSizeChange = useCallback(
    (size) => {
      dispatch(setBrushSize(size));
    },
    [dispatch],
  );

  /**
   * Change brush opacity.
   */
  const handleOpacityChange = useCallback(
    (opacity) => {
      setBrushOpacityLocal(opacity);
      dispatch(setBrushOpacity(opacity));
    },
    [dispatch],
  );

  /**
   * Undo the last stroke.
   */
  const handleUndo = useCallback(() => {
    dispatch(undoStroke());
  }, [dispatch]);

  /**
   * Redo a previously undone stroke.
   */
  const handleRedo = useCallback(() => {
    dispatch(redoStroke());
  }, [dispatch]);

  /**
   * Clear the canvas with a confirmation.
   */
  const handleClear = useCallback(() => {
    Alert.alert(
      'Clear Canvas',
      'Are you sure you want to clear the entire canvas? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            dispatch(clearCanvasAction());
            syncClearCanvas();
          },
        },
      ],
    );
  }, [dispatch, syncClearCanvas]);

  /**
   * Toggle the color picker panel.
   */
  const toggleColorPicker = useCallback(() => {
    setShowColorPicker((prev) => !prev);
    setShowBrushSettings(false);
  }, []);

  /**
   * Toggle the brush settings panel.
   */
  const toggleBrushSettings = useCallback(() => {
    setShowBrushSettings((prev) => !prev);
    setShowColorPicker(false);
  }, []);

  /**
   * Capture the canvas and save to Firebase, then navigate to complete screen.
   */
  const handleDone = useCallback(async () => {
    if (isSaving) return;

    try {
      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });

      const coupleId = coupleData?.id || userProfile?.coupleId;
      if (!coupleId) {
        Alert.alert('Error', 'Could not determine couple ID. Please try again.');
        return;
      }

      const result = await dispatch(
        saveDrawing({
          coupleId,
          drawingData: {
            type: mode,
            prompt: promptText,
            canvasWidth: CANVAS_WIDTH,
            canvasHeight: CANVAS_HEIGHT,
          },
          imageUri: uri,
        }),
      ).unwrap();

      navigation.replace('DrawingComplete', {
        drawingId: result.id,
        imageUrl: result.imageUrl,
        mode,
        prompt: promptText,
        timeSpent: elapsedTime,
      });
    } catch (error) {
      Alert.alert('Save Failed', 'Could not save your drawing. Please try again.');
    }
  }, [isSaving, coupleData, userProfile, dispatch, mode, promptText, navigation, elapsedTime]);

  /**
   * Navigate back with confirmation if there are strokes on the canvas.
   */
  const handleBack = useCallback(() => {
    if (strokes.length > 0) {
      Alert.alert(
        'Leave Canvas?',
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
  }, [strokes, navigation]);

  const undoCount = useSelector((state) => state.drawing.undoStack.length);
  const redoCount = useSelector((state) => state.drawing.redoStack.length);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={22} color={COLORS.grey800} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          {promptText ? (
            <View style={styles.promptChip}>
              <Icon name="sparkles" size={12} color={COLORS.primary} />
              <Text style={styles.promptChipText} numberOfLines={1}>
                {promptText}
              </Text>
            </View>
          ) : (
            <Text style={styles.headerModeLabel}>
              {mode === DRAWING_MODES.COLLABORATIVE ? 'Collaborative' : 'Turn-Based'}
            </Text>
          )}
        </View>

        <View style={styles.timerBadge}>
          <Icon name="time-outline" size={14} color={COLORS.grey600} />
          <Text style={styles.timerText}>{formattedTime}</Text>
        </View>
      </View>

      {/* Partner drawing indicator */}
      {isPartnerDrawing && (
        <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)} style={styles.partnerIndicator}>
          <View style={styles.partnerDot} />
          <Text style={styles.partnerIndicatorText}>{partnerName} is drawing...</Text>
        </Animated.View>
      )}

      {/* Canvas Area */}
      <View style={styles.canvasContainer}>
        <ViewShot ref={viewShotRef} style={styles.viewShot} options={{ format: 'png', quality: 1 }}>
          <DrawingCanvas
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            strokes={strokes}
            partnerStrokes={partnerStrokes}
            currentTool={currentTool}
            currentColor={currentColor}
            brushSize={brushSize}
            brushOpacity={brushOpacity}
            onStrokeStart={handleStrokeStart}
            onStrokeUpdate={handleStrokeUpdate}
            onStrokeEnd={handleStrokeEnd}
            editable={true}
            showPartnerCursor={true}
          />
        </ViewShot>

        {/* Partner cursor overlay */}
        {partnerCurrentStroke && (
          <PartnerCursor
            stroke={partnerCurrentStroke}
            isDrawing={isPartnerDrawing}
          />
        )}
      </View>

      {/* Bottom Controls */}
      <View style={[styles.bottomControls, { paddingBottom: insets.bottom + SPACING.sm }]}>
        {/* Undo/Redo + Actions row */}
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
              <Text style={styles.clearBtnText}>Clear</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.doneBtn}
              onPress={handleDone}
              disabled={isSaving}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={COLORS.gradient.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.doneBtnGradient}
              >
                {isSaving ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <>
                    <Icon name="checkmark-circle" size={18} color={COLORS.white} />
                    <Text style={styles.doneBtnText}>Done</Text>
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
                style={[
                  styles.brushDot,
                  {
                    width: Math.max(4, Math.min(16, brushSize)),
                    height: Math.max(4, Math.min(16, brushSize)),
                    borderRadius: Math.max(2, Math.min(8, brushSize / 2)),
                    backgroundColor: currentColor,
                  },
                ]}
              />
            </View>
            <Text style={styles.brushSizeLabel}>{Math.round(brushSize)}px</Text>
          </TouchableOpacity>
        </View>

        {/* ToolBar */}
        <ToolBar activeTool={currentTool} onToolSelect={handleToolSelect} />

        {/* Color Picker Panel */}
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

        {/* Brush Size Panel */}
        {showBrushSettings && (
          <BrushSizeSlider
            value={brushSize}
            onValueChange={handleBrushSizeChange}
            color={currentColor}
          />
        )}
      </View>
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
    marginHorizontal: SPACING.sm,
  },
  headerModeLabel: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
  },
  promptChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    maxWidth: SCREEN.width * 0.55,
    gap: SPACING.xs,
  },
  promptChipText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.primary,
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

  /* Partner indicator */
  partnerIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.purple + '12',
    gap: SPACING.xs,
  },
  partnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.purple,
  },
  partnerIndicatorText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.purple,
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

  /* Partner cursor */
  partnerCursor: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 10,
  },
  partnerCursorInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.partner1Cursor + '40',
    borderWidth: 2,
    borderColor: COLORS.partner1Cursor,
  },
  partnerCursorLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: 9,
    color: COLORS.partner1Cursor,
    marginTop: 2,
    backgroundColor: COLORS.white + 'CC',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },

  /* Bottom Controls */
  bottomControls: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.grey100,
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },

  /* Actions row */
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.error + '10',
    gap: SPACING.xs,
  },
  clearBtnText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.error,
  },
  doneBtn: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    ...SHADOWS.colored(COLORS.primary),
  },
  doneBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
  },
  doneBtnText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.white,
  },

  /* Quick controls */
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
  brushDot: {
    backgroundColor: COLORS.grey800,
  },
  brushSizeLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.grey600,
  },

  /* Panels */
  panelContainer: {
    marginTop: SPACING.sm,
  },

  /* Brush Size Slider */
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
  brushPreviewRow: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    height: 50,
  },
  brushPreviewCircle: {
    backgroundColor: COLORS.grey800,
  },
});

export default CollaborativeCanvas;
