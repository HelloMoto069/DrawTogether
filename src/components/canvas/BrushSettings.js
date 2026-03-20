import React, { useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  PanResponder,
  Animated,
} from 'react-native';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';
import { DRAWING } from '../../theme';

const MIN_BRUSH = DRAWING?.minBrushSize || 1;
const MAX_BRUSH = DRAWING?.maxBrushSize || 50;

/**
 * Live preview circle that shows the current brush configuration.
 * Displays an actual-size (capped for display) circle with the active
 * color and opacity.
 */
const BrushPreview = React.memo(({ brushSize, opacity, color }) => {
  // Cap display size so it doesn't overflow the preview area
  const displaySize = Math.min(brushSize, 60);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Subtle pulse when settings change
  React.useEffect(() => {
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.15, duration: 120, useNativeDriver: true }),
      Animated.spring(pulseAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
  }, [brushSize, opacity, pulseAnim]);

  return (
    <View style={styles.previewContainer}>
      {/* Checkerboard background to show opacity */}
      <View style={styles.previewCheckerboard}>
        {Array.from({ length: 16 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.previewCheckerSquare,
              {
                backgroundColor:
                  (Math.floor(i / 4) + (i % 4)) % 2 === 0 ? '#F0F0F0' : '#FFFFFF',
              },
            ]}
          />
        ))}
      </View>

      <Animated.View
        style={[
          styles.previewCircle,
          {
            width: displaySize,
            height: displaySize,
            borderRadius: displaySize / 2,
            backgroundColor: color || COLORS.black,
            opacity,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      />

      <Text style={styles.previewLabel}>
        {brushSize}px / {Math.round(opacity * 100)}%
      </Text>
    </View>
  );
});

BrushPreview.displayName = 'BrushPreview';

/**
 * Custom slider component with themed track, fill, and draggable knob.
 *
 * @param {object} props
 * @param {number} props.value - Current value (0-1 normalised)
 * @param {function} props.onValueChange - Called with new normalised value
 * @param {string} props.trackColor - Colour used for the filled portion
 * @param {string} [props.label] - Optional text label above the slider
 * @param {string} [props.valueLabel] - Optional formatted value string
 */
const CustomSlider = React.memo(
  ({ value, onValueChange, trackColor, label, valueLabel }) => {
    const trackWidthRef = useRef(0);

    const panResponder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponder: () => true,
          onPanResponderGrant: (evt) => {
            if (trackWidthRef.current > 0) {
              const val = Math.max(
                0,
                Math.min(1, evt.nativeEvent.locationX / trackWidthRef.current),
              );
              onValueChange(val);
            }
          },
          onPanResponderMove: (evt) => {
            if (trackWidthRef.current > 0) {
              const val = Math.max(
                0,
                Math.min(1, evt.nativeEvent.locationX / trackWidthRef.current),
              );
              onValueChange(val);
            }
          },
        }),
      [onValueChange],
    );

    return (
      <View style={styles.sliderWrapper}>
        {label && (
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>{label}</Text>
            {valueLabel && <Text style={styles.sliderValueLabel}>{valueLabel}</Text>}
          </View>
        )}

        <View
          style={styles.sliderTrackOuter}
          onLayout={(e) => {
            trackWidthRef.current = e.nativeEvent.layout.width;
          }}
          {...panResponder.panHandlers}
        >
          {/* Background track */}
          <View style={styles.sliderTrack} />

          {/* Filled portion */}
          <View
            style={[
              styles.sliderFill,
              {
                width: `${value * 100}%`,
                backgroundColor: trackColor || COLORS.primary,
              },
            ]}
          />

          {/* Knob */}
          <View
            style={[
              styles.sliderKnob,
              {
                left: `${value * 100}%`,
                borderColor: trackColor || COLORS.primary,
              },
            ]}
          />
        </View>
      </View>
    );
  },
);

CustomSlider.displayName = 'CustomSlider';

/**
 * BrushSettings - Panel for adjusting brush size, opacity, and smoothing.
 *
 * Features a live preview circle, a brush size slider (1-50 px), an opacity
 * slider (0-100%), and a smoothing toggle switch.
 *
 * @param {object} props
 * @param {number} props.brushSize - Current brush size in pixels
 * @param {number} props.opacity - Current opacity (0-1)
 * @param {boolean} props.smoothing - Whether stroke smoothing is enabled
 * @param {function} props.onBrushSizeChange - Callback with new brush size
 * @param {function} props.onOpacityChange - Callback with new opacity (0-1)
 * @param {function} props.onSmoothingToggle - Callback with new boolean value
 * @param {string} [props.currentColor] - Active color for the preview circle
 */
const BrushSettings = ({
  brushSize = 5,
  opacity = 1,
  smoothing = true,
  onBrushSizeChange,
  onOpacityChange,
  onSmoothingToggle,
  currentColor = '#000000',
}) => {
  /**
   * Normalise brush size to 0-1 for the slider, and convert back on change.
   */
  const normalisedSize = useMemo(
    () => (brushSize - MIN_BRUSH) / (MAX_BRUSH - MIN_BRUSH),
    [brushSize],
  );

  const handleSizeChange = useCallback(
    (normalised) => {
      const size = Math.round(MIN_BRUSH + normalised * (MAX_BRUSH - MIN_BRUSH));
      if (onBrushSizeChange) {
        onBrushSizeChange(size);
      }
    },
    [onBrushSizeChange],
  );

  const handleOpacityChange = useCallback(
    (val) => {
      if (onOpacityChange) {
        onOpacityChange(parseFloat(val.toFixed(2)));
      }
    },
    [onOpacityChange],
  );

  const handleSmoothingToggle = useCallback(
    (val) => {
      if (onSmoothingToggle) {
        onSmoothingToggle(val);
      }
    },
    [onSmoothingToggle],
  );

  return (
    <View style={styles.container}>
      {/* Live brush preview */}
      <BrushPreview
        brushSize={brushSize}
        opacity={opacity}
        color={currentColor}
      />

      {/* Brush size slider */}
      <CustomSlider
        value={normalisedSize}
        onValueChange={handleSizeChange}
        trackColor={COLORS.primary}
        label="Brush Size"
        valueLabel={`${brushSize}px`}
      />

      {/* Opacity slider */}
      <CustomSlider
        value={opacity}
        onValueChange={handleOpacityChange}
        trackColor={COLORS.secondary}
        label="Opacity"
        valueLabel={`${Math.round(opacity * 100)}%`}
      />

      {/* Smoothing toggle */}
      <View style={styles.toggleRow}>
        <View style={styles.toggleInfo}>
          <Text style={styles.toggleLabel}>Stroke Smoothing</Text>
          <Text style={styles.toggleDescription}>
            Smooth brush strokes using spline interpolation
          </Text>
        </View>
        <Switch
          value={smoothing}
          onValueChange={handleSmoothingToggle}
          trackColor={{
            false: COLORS.grey300,
            true: COLORS.primaryLight,
          }}
          thumbColor={smoothing ? COLORS.primary : COLORS.grey400}
          ios_backgroundColor={COLORS.grey300}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    ...SHADOWS.md,
  },

  /* Preview */
  previewContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 100,
    marginBottom: SPACING.base,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
  },
  previewCheckerboard: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  previewCheckerSquare: {
    width: '25%',
    height: '25%',
  },
  previewCircle: {
    zIndex: 1,
  },
  previewLabel: {
    marginTop: SPACING.sm,
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.grey500,
    zIndex: 1,
  },

  /* Slider */
  sliderWrapper: {
    marginBottom: SPACING.base,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sliderLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.grey700,
  },
  sliderValueLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.primary,
    minWidth: 44,
    textAlign: 'right',
  },
  sliderTrackOuter: {
    height: 32,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrack: {
    height: 6,
    backgroundColor: COLORS.grey200,
    borderRadius: 3,
  },
  sliderFill: {
    position: 'absolute',
    height: 6,
    borderRadius: 3,
    top: 13, // vertically center fill on track ((32 - 6) / 2)
  },
  sliderKnob: {
    position: 'absolute',
    top: 6, // vertically center knob ((32 - 20) / 2)
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    marginLeft: -10,
    ...SHADOWS.sm,
  },

  /* Toggle */
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.grey200,
  },
  toggleInfo: {
    flex: 1,
    marginRight: SPACING.md,
  },
  toggleLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.grey800,
  },
  toggleDescription: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.grey500,
    marginTop: 2,
  },
});

export default React.memo(BrushSettings);
