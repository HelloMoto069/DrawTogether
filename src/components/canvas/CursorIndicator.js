import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';

const CURSOR_SIZE = 24;
const CURSOR_BORDER = 3;
const LABEL_OFFSET_Y = -36;
const FADE_DURATION = 250;

/**
 * CursorIndicator - Shows a partner's cursor position on the canvas.
 *
 * Renders an animated circle at the partner's current touch coordinates,
 * along with their name in a floating label above. The cursor smoothly
 * fades in when drawing starts and fades out when drawing ends.
 *
 * @param {object} props
 * @param {number} props.x - Horizontal position of the cursor on the canvas
 * @param {number} props.y - Vertical position of the cursor on the canvas
 * @param {string} props.color - Partner's chosen drawing color (hex)
 * @param {string} props.partnerName - Display name shown above the cursor
 * @param {boolean} props.visible - Whether the cursor should be visible
 */
const CursorIndicator = ({
  x = 0,
  y = 0,
  color = COLORS.partner1Cursor,
  partnerName = 'Partner',
  visible = false,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const posXAnim = useRef(new Animated.Value(x)).current;
  const posYAnim = useRef(new Animated.Value(y)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef(null);

  /**
   * Fade in/out and scale when visibility changes.
   */
  useEffect(() => {
    if (visible) {
      // Start pulse loop
      if (!pulseRef.current) {
        pulseRef.current = Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.3,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
        );
        pulseRef.current.start();
      }

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: FADE_DURATION,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 120,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Stop pulse
      if (pulseRef.current) {
        pulseRef.current.stop();
        pulseRef.current = null;
        pulseAnim.setValue(1);
      }

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: FADE_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.5,
          duration: FADE_DURATION,
          useNativeDriver: true,
        }),
      ]).start();
    }

    return () => {
      if (pulseRef.current) {
        pulseRef.current.stop();
        pulseRef.current = null;
      }
    };
  }, [visible, fadeAnim, scaleAnim, pulseAnim]);

  /**
   * Smoothly animate position changes so the cursor doesn't jump.
   */
  useEffect(() => {
    Animated.parallel([
      Animated.spring(posXAnim, {
        toValue: x,
        friction: 10,
        tension: 180,
        useNativeDriver: true,
      }),
      Animated.spring(posYAnim, {
        toValue: y,
        friction: 10,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [x, y, posXAnim, posYAnim]);

  /**
   * Truncated name for the label (max 12 characters).
   */
  const displayName = useMemo(() => {
    if (!partnerName) return 'Partner';
    return partnerName.length > 12
      ? partnerName.slice(0, 11) + '...'
      : partnerName;
  }, [partnerName]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [
            { translateX: Animated.subtract(posXAnim, CURSOR_SIZE / 2) },
            { translateY: Animated.subtract(posYAnim, CURSOR_SIZE / 2) },
            { scale: scaleAnim },
          ],
        },
      ]}
    >
      {/* Partner name label */}
      <View style={[styles.labelContainer, { top: LABEL_OFFSET_Y }]}>
        <View style={[styles.labelBubble, { backgroundColor: color }]}>
          <Text style={styles.labelText} numberOfLines={1}>
            {displayName}
          </Text>
        </View>
        {/* Small triangle pointer */}
        <View style={[styles.labelArrow, { borderTopColor: color }]} />
      </View>

      {/* Pulse ring */}
      <Animated.View
        style={[
          styles.pulseRing,
          {
            borderColor: color,
            transform: [{ scale: pulseAnim }],
            opacity: Animated.multiply(
              fadeAnim,
              pulseAnim.interpolate({
                inputRange: [1, 1.3],
                outputRange: [0.4, 0],
              }),
            ),
          },
        ]}
      />

      {/* Main cursor circle */}
      <View style={[styles.cursorOuter, { borderColor: color }]}>
        <View style={[styles.cursorInner, { backgroundColor: color }]} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: CURSOR_SIZE,
    height: CURSOR_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },

  /* Cursor circle */
  cursorOuter: {
    width: CURSOR_SIZE,
    height: CURSOR_SIZE,
    borderRadius: CURSOR_SIZE / 2,
    borderWidth: CURSOR_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    ...SHADOWS.sm,
  },
  cursorInner: {
    width: CURSOR_SIZE - CURSOR_BORDER * 2 - 4,
    height: CURSOR_SIZE - CURSOR_BORDER * 2 - 4,
    borderRadius: (CURSOR_SIZE - CURSOR_BORDER * 2 - 4) / 2,
  },

  /* Pulse animation ring */
  pulseRing: {
    position: 'absolute',
    width: CURSOR_SIZE + 16,
    height: CURSOR_SIZE + 16,
    borderRadius: (CURSOR_SIZE + 16) / 2,
    borderWidth: 2,
  },

  /* Name label */
  labelContainer: {
    position: 'absolute',
    alignItems: 'center',
    left: -40,
    right: -40,
  },
  labelBubble: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
    ...SHADOWS.sm,
  },
  labelText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.xs,
    color: COLORS.white,
    textAlign: 'center',
  },
  labelArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 5,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});

export default React.memo(CursorIndicator);
