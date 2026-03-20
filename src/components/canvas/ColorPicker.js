import React, { useState, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';
import { DRAWING } from '../../theme';

const PRESET_COLORS = DRAWING?.defaultColors || [
  '#000000', '#FFFFFF', '#FF0000', '#FF6B6B', '#FF9F43',
  '#FFE66D', '#2ED573', '#4ECDC4', '#3742FA', '#6C5CE7',
  '#FD79A8', '#A29BFE', '#636E72', '#DFE6E9', '#B2BEC3',
  '#74B9FF', '#55EFC4', '#FFEAA7', '#FAB1A0', '#E17055',
];

const WHEEL_SIZE = 200;
const WHEEL_RADIUS = WHEEL_SIZE / 2;
const KNOB_SIZE = 28;
const MAX_RECENT_COLORS = 8;

/**
 * Convert HSV values to a hex color string.
 */
const hsvToHex = (h, s, v) => {
  const hi = Math.floor(h / 60) % 6;
  const f = h / 60 - Math.floor(h / 60);
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);

  let r, g, b;
  switch (hi) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
    default: r = 0; g = 0; b = 0;
  }

  const toHex = (c) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

/**
 * Convert hex color to HSV.
 */
const hexToHsv = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, v: 0 };

  const r = parseInt(result[1], 16) / 255;
  const g = parseInt(result[2], 16) / 255;
  const b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) * 60; break;
      case g: h = ((b - r) / d + 2) * 60; break;
      case b: h = ((r - g) / d + 4) * 60; break;
    }
  }

  return {
    h,
    s: max === 0 ? 0 : d / max,
    v: max,
  };
};

/**
 * Small color swatch circle used in the preset grid and recent colors.
 */
const ColorSwatch = React.memo(({ color, isSelected, onPress, size = 36 }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = useCallback(() => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.8, duration: 60, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    onPress(color);
  }, [color, onPress, scaleAnim]);

  const isWhite = color.toUpperCase() === '#FFFFFF' || color.toUpperCase() === '#FFF';

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={handlePress}>
      <Animated.View
        style={[
          styles.swatchContainer,
          { transform: [{ scale: scaleAnim }] },
          isSelected && styles.swatchSelected,
        ]}
      >
        <View
          style={[
            styles.swatch,
            {
              backgroundColor: color,
              width: size,
              height: size,
              borderRadius: size / 2,
            },
            isWhite && styles.swatchWhiteBorder,
          ]}
        >
          {isSelected && (
            <Icon
              name="checkmark"
              size={size * 0.45}
              color={isWhite ? COLORS.grey800 : COLORS.white}
            />
          )}
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
});

ColorSwatch.displayName = 'ColorSwatch';

/**
 * Color wheel for custom color selection via HSV.
 * Users drag around the wheel to pick hue, and a brightness/saturation bar
 * appears below.
 */
const ColorWheel = React.memo(({ selectedColor, onColorChange }) => {
  const hsv = useMemo(() => hexToHsv(selectedColor), [selectedColor]);
  const [currentHsv, setCurrentHsv] = useState(hsv);

  const wheelRef = useRef(null);
  const wheelLayoutRef = useRef({ x: 0, y: 0 });

  const handleWheelLayout = useCallback((event) => {
    const { x, y } = event.nativeEvent.layout;
    wheelLayoutRef.current = { x, y };
  }, []);

  /**
   * Compute angle from center + distance for hue & saturation.
   */
  const positionToHueSat = useCallback((px, py) => {
    const cx = WHEEL_RADIUS;
    const cy = WHEEL_RADIUS;
    const dx = px - cx;
    const dy = py - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const clampedDist = Math.min(dist, WHEEL_RADIUS);
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    return {
      h: angle,
      s: clampedDist / WHEEL_RADIUS,
    };
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const { h, s } = positionToHueSat(locationX, locationY);
          const newHsv = { h, s, v: currentHsv.v };
          setCurrentHsv(newHsv);
          onColorChange(hsvToHex(newHsv.h, newHsv.s, newHsv.v));
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const { h, s } = positionToHueSat(locationX, locationY);
          const newHsv = { h, s, v: currentHsv.v };
          setCurrentHsv(newHsv);
          onColorChange(hsvToHex(newHsv.h, newHsv.s, newHsv.v));
        },
      }),
    [positionToHueSat, currentHsv.v, onColorChange],
  );

  /**
   * Brightness slider pan responder.
   */
  const brightnessPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX } = evt.nativeEvent;
          const v = Math.max(0, Math.min(1, locationX / WHEEL_SIZE));
          const newHsv = { ...currentHsv, v };
          setCurrentHsv(newHsv);
          onColorChange(hsvToHex(newHsv.h, newHsv.s, v));
        },
        onPanResponderMove: (evt) => {
          const { locationX } = evt.nativeEvent;
          const v = Math.max(0, Math.min(1, locationX / WHEEL_SIZE));
          const newHsv = { ...currentHsv, v };
          setCurrentHsv(newHsv);
          onColorChange(hsvToHex(newHsv.h, newHsv.s, v));
        },
      }),
    [currentHsv, onColorChange],
  );

  // Knob position on the wheel
  const knobAngle = (currentHsv.h * Math.PI) / 180;
  const knobDist = currentHsv.s * WHEEL_RADIUS;
  const knobX = WHEEL_RADIUS + Math.cos(knobAngle) * knobDist - KNOB_SIZE / 2;
  const knobY = WHEEL_RADIUS + Math.sin(knobAngle) * knobDist - KNOB_SIZE / 2;

  // Conic gradient approximation rendered as a series of wedges
  const wheelColors = useMemo(() => {
    const segments = 36;
    const result = [];
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * 360;
      result.push(hsvToHex(angle, 1, 1));
    }
    return result;
  }, []);

  return (
    <View style={styles.wheelContainer}>
      {/* Color Wheel */}
      <View
        ref={wheelRef}
        style={styles.wheel}
        onLayout={handleWheelLayout}
        {...panResponder.panHandlers}
      >
        {/* Render wheel segments */}
        {wheelColors.map((color, index) => {
          const angle = (index / wheelColors.length) * 360;
          const nextAngle = ((index + 1) / wheelColors.length) * 360;
          return (
            <View
              key={index}
              style={[
                styles.wheelSegment,
                {
                  backgroundColor: color,
                  transform: [
                    { rotate: `${angle}deg` },
                    { translateX: WHEEL_RADIUS * 0.25 },
                  ],
                  width: WHEEL_RADIUS,
                  height: (2 * Math.PI * WHEEL_RADIUS) / wheelColors.length + 2,
                },
              ]}
            />
          );
        })}

        {/* White center for saturation gradient */}
        <View style={styles.wheelCenter} />

        {/* Selector knob */}
        <View
          style={[
            styles.wheelKnob,
            {
              left: knobX,
              top: knobY,
              backgroundColor: selectedColor,
            },
          ]}
        />
      </View>

      {/* Brightness Slider */}
      <View style={styles.brightnessContainer}>
        <Text style={styles.sliderLabel}>Brightness</Text>
        <View style={styles.brightnessTrack} {...brightnessPanResponder.panHandlers}>
          <View
            style={[
              styles.brightnessGradient,
              {
                backgroundColor: hsvToHex(currentHsv.h, currentHsv.s, 1),
              },
            ]}
          >
            <View style={styles.brightnessOverlay} />
          </View>
          <View
            style={[
              styles.brightnessKnob,
              {
                left: currentHsv.v * WHEEL_SIZE - 10,
                backgroundColor: selectedColor,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
});

ColorWheel.displayName = 'ColorWheel';

/**
 * ColorPicker - Full-featured color selection component with preset palette,
 * recently used colors, a custom color wheel, and an opacity slider.
 *
 * @param {object} props
 * @param {string} props.selectedColor - Currently selected hex color
 * @param {number} props.opacity - Current opacity value (0-1)
 * @param {function} props.onColorSelect - Callback with new hex color
 * @param {function} props.onOpacityChange - Callback with new opacity value (0-1)
 */
const ColorPicker = ({
  selectedColor = '#000000',
  opacity = 1,
  onColorSelect,
  onOpacityChange,
}) => {
  const [recentColors, setRecentColors] = useState([]);
  const [showWheel, setShowWheel] = useState(false);
  const wheelExpandAnim = useRef(new Animated.Value(0)).current;
  const opacitySliderWidth = useRef(0);

  /**
   * Select a color from the preset palette or recent colors list.
   */
  const handleColorSelect = useCallback(
    (color) => {
      // Add to recent colors (avoid duplicates, cap at max)
      setRecentColors((prev) => {
        const filtered = prev.filter((c) => c !== color);
        return [color, ...filtered].slice(0, MAX_RECENT_COLORS);
      });

      if (onColorSelect) {
        onColorSelect(color);
      }
    },
    [onColorSelect],
  );

  /**
   * Handle color change from the custom wheel.
   */
  const handleWheelColorChange = useCallback(
    (color) => {
      if (onColorSelect) {
        onColorSelect(color);
      }
    },
    [onColorSelect],
  );

  /**
   * Toggle the custom color wheel panel.
   */
  const toggleWheel = useCallback(() => {
    const toValue = showWheel ? 0 : 1;
    setShowWheel(!showWheel);
    Animated.spring(wheelExpandAnim, {
      toValue,
      friction: 8,
      tension: 100,
      useNativeDriver: false,
    }).start();
  }, [showWheel, wheelExpandAnim]);

  /**
   * Opacity slider pan responder.
   */
  const opacityPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          if (opacitySliderWidth.current > 0 && onOpacityChange) {
            const val = Math.max(
              0,
              Math.min(1, evt.nativeEvent.locationX / opacitySliderWidth.current),
            );
            onOpacityChange(val);
          }
        },
        onPanResponderMove: (evt) => {
          if (opacitySliderWidth.current > 0 && onOpacityChange) {
            const val = Math.max(
              0,
              Math.min(1, evt.nativeEvent.locationX / opacitySliderWidth.current),
            );
            onOpacityChange(val);
          }
        },
      }),
    [onOpacityChange],
  );

  const wheelHeight = wheelExpandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 300],
  });

  return (
    <View style={styles.container}>
      {/* Current color preview + hex label */}
      <View style={styles.headerRow}>
        <View style={styles.previewSection}>
          <View style={[styles.currentPreview, { backgroundColor: selectedColor, opacity }]}>
            {selectedColor.toUpperCase() === '#FFFFFF' && (
              <View style={styles.previewWhiteBorder} />
            )}
          </View>
          <Text style={styles.hexLabel}>{selectedColor.toUpperCase()}</Text>
        </View>

        <View style={styles.headerActions}>
          {/* Eyedropper button */}
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Icon name="eyedrop-outline" size={20} color={COLORS.grey700} />
          </TouchableOpacity>

          {/* Toggle custom color wheel */}
          <TouchableOpacity
            style={[styles.actionButton, showWheel && styles.actionButtonActive]}
            activeOpacity={0.7}
            onPress={toggleWheel}
          >
            <Icon
              name="color-filter-outline"
              size={20}
              color={showWheel ? COLORS.primary : COLORS.grey700}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Preset colors grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Colors</Text>
        <View style={styles.colorGrid}>
          {PRESET_COLORS.map((color) => (
            <ColorSwatch
              key={color}
              color={color}
              isSelected={selectedColor === color}
              onPress={handleColorSelect}
              size={32}
            />
          ))}
        </View>
      </View>

      {/* Recently used colors */}
      {recentColors.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentRow}
          >
            {recentColors.map((color, index) => (
              <ColorSwatch
                key={`recent_${color}_${index}`}
                color={color}
                isSelected={selectedColor === color}
                onPress={handleColorSelect}
                size={30}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Custom color wheel (expandable) */}
      <Animated.View style={[styles.wheelPanel, { height: wheelHeight, overflow: 'hidden' }]}>
        {showWheel && (
          <ColorWheel selectedColor={selectedColor} onColorChange={handleWheelColorChange} />
        )}
      </Animated.View>

      {/* Opacity slider */}
      <View style={styles.section}>
        <View style={styles.sliderHeader}>
          <Text style={styles.sectionTitle}>Opacity</Text>
          <Text style={styles.sliderValue}>{Math.round(opacity * 100)}%</Text>
        </View>
        <View
          style={styles.opacityTrackContainer}
          onLayout={(e) => {
            opacitySliderWidth.current = e.nativeEvent.layout.width;
          }}
          {...opacityPanResponder.panHandlers}
        >
          {/* Checkerboard background to visualise transparency */}
          <View style={styles.checkerboard}>
            {Array.from({ length: 20 }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.checkerSquare,
                  { backgroundColor: i % 2 === 0 ? '#E0E0E0' : '#FFFFFF' },
                ]}
              />
            ))}
          </View>

          {/* Color overlay with gradient opacity */}
          <View style={styles.opacityTrack}>
            <View
              style={[
                styles.opacityFill,
                {
                  backgroundColor: selectedColor,
                  width: `${opacity * 100}%`,
                },
              ]}
            />
          </View>

          {/* Slider knob */}
          <View
            style={[
              styles.opacityKnob,
              {
                left: `${opacity * 100}%`,
                borderColor: selectedColor,
              },
            ]}
          />
        </View>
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

  /* Header */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  previewSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentPreview: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.grey200,
    ...SHADOWS.sm,
  },
  previewWhiteBorder: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
    borderColor: COLORS.grey300,
    borderRadius: RADIUS.md - 2,
  },
  hexLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.grey700,
    marginLeft: SPACING.sm,
    letterSpacing: 0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  actionButtonActive: {
    backgroundColor: COLORS.primary + '15',
  },

  /* Sections */
  section: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.xs,
    color: COLORS.grey500,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },

  /* Color grid */
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  swatchContainer: {
    padding: 2,
    borderRadius: 999,
  },
  swatchSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  swatch: {
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  swatchWhiteBorder: {
    borderWidth: 1,
    borderColor: COLORS.grey300,
  },

  /* Recent colors */
  recentRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },

  /* Color wheel panel */
  wheelPanel: {
    marginBottom: SPACING.md,
  },
  wheelContainer: {
    alignItems: 'center',
    paddingTop: SPACING.md,
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_RADIUS,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.grey200,
  },
  wheelSegment: {
    position: 'absolute',
    top: WHEEL_RADIUS,
    left: 0,
    transformOrigin: '0 0',
  },
  wheelCenter: {
    position: 'absolute',
    width: WHEEL_SIZE * 0.3,
    height: WHEEL_SIZE * 0.3,
    borderRadius: WHEEL_SIZE * 0.15,
    backgroundColor: COLORS.white,
    top: WHEEL_RADIUS - WHEEL_SIZE * 0.15,
    left: WHEEL_RADIUS - WHEEL_SIZE * 0.15,
    opacity: 0.6,
  },
  wheelKnob: {
    position: 'absolute',
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    borderWidth: 3,
    borderColor: COLORS.white,
    ...SHADOWS.md,
  },

  /* Brightness slider */
  brightnessContainer: {
    width: WHEEL_SIZE,
    marginTop: SPACING.md,
  },
  sliderLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.grey500,
    marginBottom: SPACING.xs,
  },
  brightnessTrack: {
    width: WHEEL_SIZE,
    height: 24,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  brightnessGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.sm,
  },
  brightnessOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.sm,
    // Linear gradient from black to transparent (approximation)
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  brightnessKnob: {
    position: 'absolute',
    top: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.white,
    ...SHADOWS.sm,
  },

  /* Opacity slider */
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sliderValue: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.grey700,
  },
  opacityTrackContainer: {
    height: 28,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },
  checkerboard: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
  },
  checkerSquare: {
    flex: 1,
    height: '100%',
  },
  opacityTrack: {
    ...StyleSheet.absoluteFillObject,
  },
  opacityFill: {
    height: '100%',
    borderRadius: RADIUS.sm,
  },
  opacityKnob: {
    position: 'absolute',
    top: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    marginLeft: -12,
    ...SHADOWS.sm,
  },
});

export default React.memo(ColorPicker);
