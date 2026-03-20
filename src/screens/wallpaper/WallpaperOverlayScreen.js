import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  StatusBar,
  Platform,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  SlideInDown,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import { addOverlayToWallpaper } from '../../store/slices/wallpaperSlice';
import { selectUser, selectUserProfile } from '../../store/slices/authSlice';
import { selectCoupleData, selectPartnerProfile } from '../../store/slices/coupleSlice';
import useWallpaperOverlay from '../../hooks/useWallpaperOverlay';
import DrawingCanvas from '../../components/canvas/DrawingCanvas';
import ToolBar from '../../components/canvas/ToolBar';
import ColorPicker from '../../components/canvas/ColorPicker';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';

const CANVAS_WIDTH = SCREEN.width;
const CANVAS_HEIGHT = SCREEN.height;

/**
 * WallpaperOverlayScreen - Drawing overlay on partner's wallpaper.
 *
 * Shows the partner's current wallpaper as a non-editable background, with
 * a transparent drawing canvas on top. Strokes are synced in real-time via
 * useWallpaperOverlay hook. The user can draw, undo, clear, and send the
 * drawing overlay to their partner.
 */
const WallpaperOverlayScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { wallpaperId, wallpaperImageUrl } = route.params || {};

  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);
  const partnerProfile = useSelector(selectPartnerProfile);

  const coupleId = coupleData?.id || userProfile?.coupleId;

  const {
    overlayStrokes,
    isPartnerDrawingOnWallpaper,
    addOverlayStroke: syncStroke,
    setDrawingStatus,
    clearOverlay,
  } = useWallpaperOverlay(wallpaperId);

  // Drawing state
  const [strokes, setStrokes] = useState([]);
  const [currentTool, setCurrentTool] = useState('brush');
  const [currentColor, setCurrentColor] = useState('#FFFFFF');
  const [brushSize, setBrushSize] = useState(5);
  const [brushOpacity, setBrushOpacity] = useState(1);
  const [showToolBar, setShowToolBar] = useState(true);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(true);
  const [showTooltip, setShowTooltip] = useState(true);

  // Tooltip animation
  const tooltipOpacity = useSharedValue(1);

  useEffect(() => {
    // Auto-hide tooltip after 4 seconds
    const timeout = setTimeout(() => {
      tooltipOpacity.value = withTiming(0, { duration: 500 });
      setShowTooltip(false);
    }, 4000);
    return () => clearTimeout(timeout);
  }, [tooltipOpacity]);

  const tooltipStyle = useAnimatedStyle(() => ({
    opacity: tooltipOpacity.value,
  }));

  // Partner drawing indicator animation
  const partnerDot = useSharedValue(1);

  useEffect(() => {
    if (isPartnerDrawingOnWallpaper) {
      partnerDot.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 600 }),
          withTiming(1, { duration: 600 }),
        ),
        -1,
      );
    } else {
      partnerDot.value = withTiming(1, { duration: 200 });
    }
  }, [isPartnerDrawingOnWallpaper, partnerDot]);

  const partnerDotStyle = useAnimatedStyle(() => ({
    opacity: partnerDot.value,
  }));

  /**
   * Handle stroke start - set drawing status to true.
   */
  const handleStrokeStart = useCallback(
    (point, config) => {
      setDrawingStatus(true, { point, ...config });
      setShowToolBar(false);
    },
    [setDrawingStatus],
  );

  /**
   * Handle stroke update.
   */
  const handleStrokeUpdate = useCallback(() => {}, []);

  /**
   * Handle stroke end - save stroke, sync to Firebase, set drawing status to false.
   */
  const handleStrokeEnd = useCallback(
    (stroke) => {
      setStrokes((prev) => [...prev, stroke]);
      syncStroke(stroke);
      setDrawingStatus(false);
      setShowToolBar(true);
    },
    [syncStroke, setDrawingStatus],
  );

  /**
   * Undo the last stroke.
   */
  const handleUndo = useCallback(() => {
    setStrokes((prev) => prev.slice(0, -1));
  }, []);

  /**
   * Clear all overlay strokes with confirmation.
   */
  const handleClear = useCallback(() => {
    Alert.alert(
      'Clear Overlay',
      'Remove all your drawings from this wallpaper?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setStrokes([]);
            clearOverlay();
          },
        },
      ],
    );
  }, [clearOverlay]);

  /**
   * Send the drawing overlay to the partner.
   */
  const handleSendDrawing = useCallback(async () => {
    if (strokes.length === 0) {
      Alert.alert('Nothing to Send', 'Draw something first!');
      return;
    }

    setIsSending(true);

    try {
      // In production, we would capture the canvas as an image URI here.
      // For now, we dispatch the addOverlayToWallpaper thunk with a placeholder.
      await dispatch(
        addOverlayToWallpaper({
          wallpaperId,
          coupleId,
          drawerId: user?.uid,
          overlayImageUri: '', // Would be the captured canvas image
        }),
      ).unwrap();

      Alert.alert(
        'Drawing Sent!',
        `Your drawing has been sent to ${partnerProfile?.name || 'your partner'}'s wallpaper.`,
        [{ text: 'Done', onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      Alert.alert('Error', error || 'Failed to send drawing. Please try again.');
    } finally {
      setIsSending(false);
    }
  }, [
    dispatch,
    strokes,
    wallpaperId,
    coupleId,
    user,
    partnerProfile,
    navigation,
  ]);

  /**
   * Handle wallpaper image load success.
   */
  const handleImageLoad = useCallback(() => {
    setIsLoadingImage(false);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Wallpaper Background (non-editable) */}
      <View style={styles.wallpaperBackground}>
        {wallpaperImageUrl ? (
          <Image
            source={{ uri: wallpaperImageUrl }}
            style={styles.wallpaperImage}
            resizeMode="cover"
            onLoad={handleImageLoad}
          />
        ) : (
          <LinearGradient
            colors={COLORS.gradient.love}
            style={styles.wallpaperImage}
          />
        )}
      </View>

      {/* Loading State */}
      {isLoadingImage && wallpaperImageUrl && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.white} />
          <Text style={styles.loadingText}>Loading wallpaper...</Text>
        </View>
      )}

      {/* Transparent Drawing Canvas */}
      <View style={styles.canvasOverlay}>
        <DrawingCanvas
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          strokes={strokes}
          partnerStrokes={overlayStrokes}
          currentTool={currentTool}
          currentColor={currentColor}
          brushSize={brushSize}
          brushOpacity={brushOpacity}
          onStrokeStart={handleStrokeStart}
          onStrokeUpdate={handleStrokeUpdate}
          onStrokeEnd={handleStrokeEnd}
          editable={!isSending}
        />
      </View>

      {/* Top Bar */}
      <Animated.View
        entering={FadeInDown.duration(400)}
        style={styles.topBar}
      >
        <TouchableOpacity
          style={styles.topBarButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={22} color={COLORS.white} />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>Draw Overlay</Text>
          {isPartnerDrawingOnWallpaper && (
            <View style={styles.partnerDrawingRow}>
              <Animated.View
                style={[styles.partnerDrawingDot, partnerDotStyle]}
              />
              <Text style={styles.partnerDrawingText}>
                {partnerProfile?.name || 'Partner'} is drawing...
              </Text>
            </View>
          )}
        </View>

        <View style={styles.topBarActions}>
          <TouchableOpacity
            style={styles.topBarButton}
            onPress={handleUndo}
            activeOpacity={0.7}
          >
            <Icon name="arrow-undo" size={20} color={COLORS.white} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.topBarButton}
            onPress={handleClear}
            activeOpacity={0.7}
          >
            <Icon name="trash-outline" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Info Tooltip */}
      {showTooltip && (
        <Animated.View style={[styles.tooltip, tooltipStyle]}>
          <Icon name="information-circle" size={18} color={COLORS.white} />
          <Text style={styles.tooltipText}>
            Your drawing will appear on your partner's wallpaper!
          </Text>
        </Animated.View>
      )}

      {/* Tool Bar & Color Indicator */}
      {showToolBar && (
        <Animated.View
          entering={SlideInDown.duration(300)}
          style={styles.bottomControls}
        >
          {/* Color Selector */}
          <View style={styles.colorRow}>
            <TouchableOpacity
              style={styles.colorIndicator}
              onPress={() => setShowColorPicker(!showColorPicker)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.colorCircle,
                  { backgroundColor: currentColor },
                ]}
              />
              <Icon
                name="chevron-up"
                size={14}
                color={COLORS.grey500}
              />
            </TouchableOpacity>

            {/* Quick color dots */}
            {['#FFFFFF', '#FF6B6B', '#FFE66D', '#4ECDC4', '#6C5CE7', '#FD79A8'].map(
              (color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.quickColor,
                    { backgroundColor: color },
                    currentColor === color && styles.quickColorActive,
                    color === '#FFFFFF' && styles.quickColorWhite,
                  ]}
                  onPress={() => setCurrentColor(color)}
                  activeOpacity={0.7}
                />
              ),
            )}
          </View>

          {/* Color Picker Panel */}
          {showColorPicker && (
            <Animated.View
              entering={FadeInUp.duration(300)}
              style={styles.colorPickerPanel}
            >
              <ColorPicker
                selectedColor={currentColor}
                opacity={brushOpacity}
                onColorSelect={setCurrentColor}
                onOpacityChange={setBrushOpacity}
              />
            </Animated.View>
          )}

          {/* ToolBar */}
          <View style={styles.toolBarContainer}>
            <ToolBar activeTool={currentTool} onToolSelect={setCurrentTool} />
          </View>

          {/* Send Drawing Button */}
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSendDrawing}
            activeOpacity={0.85}
            disabled={isSending}
          >
            <LinearGradient
              colors={COLORS.gradient.love}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.sendButtonGradient}
            >
              {isSending ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Icon name="send" size={20} color={COLORS.white} />
                  <Text style={styles.sendButtonText}>Send Drawing</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },

  /* Wallpaper Background */
  wallpaperBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  wallpaperImage: {
    ...StyleSheet.absoluteFillObject,
  },

  /* Loading State */
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 5,
  },
  loadingText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.white,
    marginTop: SPACING.md,
  },

  /* Transparent Canvas Overlay */
  canvasOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },

  /* Top Bar */
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : 40,
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.sm,
    zIndex: 10,
  },
  topBarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.xs,
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
  },
  topBarTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.white,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  topBarActions: {
    flexDirection: 'row',
  },

  /* Partner Drawing Indicator */
  partnerDrawingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  partnerDrawingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
    marginRight: SPACING.xs,
  },
  partnerDrawingText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.white,
    opacity: 0.9,
  },

  /* Info Tooltip */
  tooltip: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 110 : 95,
    left: SPACING.xl,
    right: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
    zIndex: 10,
  },
  tooltipText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.white,
    flex: 1,
  },

  /* Bottom Controls */
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'ios' ? SPACING.xxl : SPACING.base,
    paddingHorizontal: SPACING.sm,
    zIndex: 10,
  },

  /* Color Row */
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  colorIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  colorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.grey200,
  },
  quickColor: {
    width: 28,
    height: 28,
    borderRadius: 14,
    ...SHADOWS.sm,
  },
  quickColorActive: {
    borderWidth: 2.5,
    borderColor: COLORS.white,
    ...SHADOWS.colored(COLORS.white),
  },
  quickColorWhite: {
    borderWidth: 1,
    borderColor: COLORS.grey300,
  },

  /* Color Picker Panel */
  colorPickerPanel: {
    marginHorizontal: SPACING.xs,
    marginBottom: SPACING.sm,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },

  /* ToolBar */
  toolBarContainer: {
    marginBottom: SPACING.sm,
  },

  /* Send Button */
  sendButton: {
    borderRadius: RADIUS.base,
    overflow: 'hidden',
    ...SHADOWS.colored(COLORS.primary),
  },
  sendButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    borderRadius: RADIUS.base,
    gap: SPACING.sm,
  },
  sendButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },
});

export default WallpaperOverlayScreen;
