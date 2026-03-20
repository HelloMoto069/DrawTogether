import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEARTS = ['❤️', '💕', '💖', '💗', '💘', '💝', '🥰', '💋'];
const PARTICLE_COUNT = 15;

const HeartParticle = ({ index }) => {
  const translateX = useSharedValue(SCREEN_WIDTH / 2);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  const heart = HEARTS[index % HEARTS.length];
  const delay = index * 150 + Math.random() * 300;
  const startX = SCREEN_WIDTH * 0.2 + Math.random() * SCREEN_WIDTH * 0.6;
  const driftX = (Math.random() - 0.5) * 120;
  const size = 16 + Math.random() * 20;

  useEffect(() => {
    translateX.value = startX;

    opacity.value = withDelay(delay, withTiming(1, { duration: 300 }));
    scale.value = withDelay(delay, withSpring(1, { damping: 6, stiffness: 150 }));

    translateY.value = withDelay(
      delay,
      withTiming(-300 - Math.random() * 200, {
        duration: 2000 + Math.random() * 1000,
        easing: Easing.out(Easing.quad),
      }),
    );

    translateX.value = withDelay(
      delay,
      withTiming(startX + driftX, {
        duration: 2000 + Math.random() * 1000,
        easing: Easing.inOut(Easing.sin),
      }),
    );

    opacity.value = withDelay(
      delay + 1500,
      withTiming(0, { duration: 800 }),
    );

    scale.value = withDelay(
      delay + 1500,
      withTiming(0.3, { duration: 800 }),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.particle, animatedStyle]}>
      <Text style={{ fontSize: size }}>{heart}</Text>
    </Animated.View>
  );
};

const HeartParticles = ({ visible, originY = 0 }) => {
  if (!visible) return null;

  return (
    <View style={[styles.container, { bottom: originY }]} pointerEvents="none">
      {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
        <HeartParticle key={i} index={i} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  particle: {
    position: 'absolute',
    bottom: 0,
  },
});

export default HeartParticles;
