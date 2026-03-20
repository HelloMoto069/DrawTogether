import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, SIZES, SPACING, RADIUS } from '../../theme';
import useTheme from '../../hooks/useTheme';

const StreakBadge = ({ streak = 0, size = 'medium', animate = true }) => {
  const { darkMode, colors } = useTheme();
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (animate && streak > 0) {
      scale.value = withSequence(
        withSpring(1.3, { damping: 4 }),
        withSpring(1, { damping: 8 }),
      );
    }
  }, [streak, animate, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const getFireEmoji = () => {
    if (streak >= 100) return '🔥🔥🔥';
    if (streak >= 30) return '🔥🔥';
    return '🔥';
  };

  const getStreakColor = () => {
    if (streak >= 100) return ['#FF0000', '#FF6B00'];
    if (streak >= 30) return ['#FF6B00', '#FFB700'];
    if (streak >= 7) return ['#FF9F43', '#FFE66D'];
    return ['#FFB700', '#FFE66D'];
  };

  const sizes = {
    small: { container: 28, text: 11, emoji: 12, padding: 4 },
    medium: { container: 36, text: 14, emoji: 16, padding: 6 },
    large: { container: 48, text: 18, emoji: 22, padding: 8 },
  };

  const s = sizes[size];

  if (streak === 0) {
    return (
      <View style={[styles.container, styles.inactiveContainer, { paddingHorizontal: s.padding + 4, backgroundColor: colors.surface }]}>
        <Text style={[styles.emoji, { fontSize: s.emoji }]}>🔥</Text>
        <Text style={[styles.streakText, styles.inactiveText, { fontSize: s.text, color: colors.textSecondary }]}>0</Text>
      </View>
    );
  }

  return (
    <Animated.View style={animatedStyle}>
      <LinearGradient
        colors={getStreakColor()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.container, { paddingHorizontal: s.padding + 4, minHeight: s.container }]}>
        <Text style={[styles.emoji, { fontSize: s.emoji }]}>{getFireEmoji()}</Text>
        <Text style={[styles.streakText, { fontSize: s.text }]}>{streak}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    paddingVertical: SPACING.xs,
    gap: 2,
  },
  inactiveContainer: {
    backgroundColor: COLORS.grey200,
  },
  emoji: {
    textAlign: 'center',
  },
  streakText: {
    fontFamily: FONTS.heading.bold,
    color: COLORS.white,
  },
  inactiveText: {
    color: COLORS.grey500,
  },
});

export default StreakBadge;
