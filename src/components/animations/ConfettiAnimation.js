import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { COLORS } from '../../theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CONFETTI_COLORS = [
  COLORS.primary,
  COLORS.secondary,
  COLORS.accent,
  COLORS.purple,
  COLORS.pink,
  COLORS.orange,
  '#FF6B6B',
  '#4ECDC4',
  '#FFE66D',
  '#6C5CE7',
];

const CONFETTI_COUNT = 50;

const ConfettiPiece = ({ index, onComplete }) => {
  const translateX = useSharedValue(Math.random() * SCREEN_WIDTH);
  const translateY = useSharedValue(-20);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0);

  const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
  const size = 6 + Math.random() * 8;
  const isCircle = Math.random() > 0.5;
  const delay = Math.random() * 1500;
  const horizontalDrift = (Math.random() - 0.5) * SCREEN_WIDTH * 0.8;
  const duration = 2000 + Math.random() * 1500;

  useEffect(() => {
    scale.value = withDelay(delay, withTiming(1, { duration: 200 }));

    translateY.value = withDelay(
      delay,
      withTiming(SCREEN_HEIGHT + 50, {
        duration,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
    );

    translateX.value = withDelay(
      delay,
      withTiming(translateX.value + horizontalDrift, {
        duration,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
    );

    rotation.value = withDelay(
      delay,
      withRepeat(
        withTiming(360, { duration: 800 + Math.random() * 400, easing: Easing.linear }),
        -1,
      ),
    );

    opacity.value = withDelay(
      delay + duration * 0.7,
      withTiming(0, { duration: duration * 0.3 }),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotation.value}deg` },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.confettiPiece,
        {
          width: size,
          height: isCircle ? size : size * 2.5,
          backgroundColor: color,
          borderRadius: isCircle ? size / 2 : 2,
        },
        animatedStyle,
      ]}
    />
  );
};

const ConfettiAnimation = ({ visible, onComplete, duration = 4000 }) => {
  useEffect(() => {
    if (visible && onComplete) {
      const timer = setTimeout(onComplete, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, onComplete, duration]);

  if (!visible) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {Array.from({ length: CONFETTI_COUNT }).map((_, i) => (
        <ConfettiPiece key={i} index={i} onComplete={onComplete} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  confettiPiece: {
    position: 'absolute',
    top: -20,
  },
});

export default ConfettiAnimation;
