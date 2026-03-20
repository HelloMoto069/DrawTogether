import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, SIZES, SPACING } from '../../theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const RevealAnimation = ({ visible, onRevealComplete, children }) => {
  const [countdown, setCountdown] = useState(3);
  const [showContent, setShowContent] = useState(false);

  const countdownScale = useSharedValue(0);
  const countdownOpacity = useSharedValue(0);

  const curtainLeftX = useSharedValue(0);
  const curtainRightX = useSharedValue(0);
  const curtainOpacity = useSharedValue(1);

  const contentScale = useSharedValue(0.8);
  const contentOpacity = useSharedValue(0);

  const sparkleOpacity = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    // Countdown: 3... 2... 1...
    const runCountdown = (num) => {
      setCountdown(num);
      countdownScale.value = 0;
      countdownOpacity.value = 0;

      countdownScale.value = withSequence(
        withSpring(1.5, { damping: 6, stiffness: 200 }),
        withDelay(500, withTiming(0.5, { duration: 200 })),
      );
      countdownOpacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(500, withTiming(0, { duration: 200 })),
      );
    };

    runCountdown(3);
    const t2 = setTimeout(() => runCountdown(2), 900);
    const t3 = setTimeout(() => runCountdown(1), 1800);

    const tReveal = setTimeout(() => {
      // "Reveal!" text
      setCountdown(0);
      countdownScale.value = 0;
      countdownOpacity.value = 0;
      countdownScale.value = withSpring(1.2, { damping: 5 });
      countdownOpacity.value = withTiming(1, { duration: 300 });
    }, 2700);

    const tCurtain = setTimeout(() => {
      // Open curtains
      countdownOpacity.value = withTiming(0, { duration: 300 });
      curtainLeftX.value = withTiming(-SCREEN_WIDTH / 2, {
        duration: 800,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
      curtainRightX.value = withTiming(SCREEN_WIDTH / 2, {
        duration: 800,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
      curtainOpacity.value = withDelay(600, withTiming(0, { duration: 200 }));

      // Show content
      setShowContent(true);
      contentOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
      contentScale.value = withDelay(400, withSpring(1, { damping: 12 }));

      sparkleOpacity.value = withDelay(600, withSequence(
        withTiming(1, { duration: 300 }),
        withDelay(1500, withTiming(0, { duration: 500 })),
      ));
    }, 3500);

    const tComplete = setTimeout(() => {
      onRevealComplete?.();
    }, 4500);

    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tReveal);
      clearTimeout(tCurtain);
      clearTimeout(tComplete);
    };
  }, [visible]);

  const countdownStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countdownScale.value }],
    opacity: countdownOpacity.value,
  }));

  const curtainLeftStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: curtainLeftX.value }],
    opacity: curtainOpacity.value,
  }));

  const curtainRightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: curtainRightX.value }],
    opacity: curtainOpacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: contentScale.value }],
    opacity: contentOpacity.value,
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    opacity: sparkleOpacity.value,
  }));

  if (!visible) return null;

  return (
    <View style={styles.container}>
      {/* Content behind curtains */}
      {showContent && (
        <Animated.View style={[styles.contentContainer, contentStyle]}>
          {children}
        </Animated.View>
      )}

      {/* Curtains */}
      <Animated.View style={[styles.curtainLeft, curtainLeftStyle]}>
        <LinearGradient
          colors={['#1A1A2E', '#16213E', '#0F3460']}
          style={styles.curtainGradient}>
          <View style={styles.curtainPattern}>
            {Array.from({ length: 8 }).map((_, i) => (
              <View key={i} style={[styles.curtainFold, { opacity: 0.1 + i * 0.05 }]} />
            ))}
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View style={[styles.curtainRight, curtainRightStyle]}>
        <LinearGradient
          colors={['#0F3460', '#16213E', '#1A1A2E']}
          style={styles.curtainGradient}>
          <View style={styles.curtainPattern}>
            {Array.from({ length: 8 }).map((_, i) => (
              <View key={i} style={[styles.curtainFold, { opacity: 0.1 + i * 0.05 }]} />
            ))}
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Countdown overlay */}
      <Animated.View style={[styles.countdownContainer, countdownStyle]}>
        <Text style={styles.countdownText}>
          {countdown > 0 ? countdown.toString() : '✨ Reveal! ✨'}
        </Text>
      </Animated.View>

      {/* Sparkles */}
      <Animated.View style={[styles.sparkleContainer, sparkleStyle]} pointerEvents="none">
        {['✨', '🌟', '💫', '⭐', '✨', '🌟'].map((emoji, i) => (
          <Text
            key={i}
            style={[
              styles.sparkle,
              {
                top: `${15 + Math.random() * 70}%`,
                left: `${5 + Math.random() * 90}%`,
                fontSize: 20 + Math.random() * 20,
              },
            ]}>
            {emoji}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
  contentContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 101,
  },
  curtainLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_WIDTH / 2 + 2,
    height: SCREEN_HEIGHT,
    zIndex: 102,
  },
  curtainRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: SCREEN_WIDTH / 2 + 2,
    height: SCREEN_HEIGHT,
    zIndex: 102,
  },
  curtainGradient: {
    flex: 1,
  },
  curtainPattern: {
    flex: 1,
    flexDirection: 'row',
  },
  curtainFold: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.03)',
  },
  countdownContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 103,
  },
  countdownText: {
    fontFamily: FONTS.heading.bold,
    fontSize: 72,
    color: COLORS.white,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  sparkleContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 104,
  },
  sparkle: {
    position: 'absolute',
  },
});

export default RevealAnimation;
