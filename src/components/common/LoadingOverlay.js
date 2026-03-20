import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { COLORS, FONTS, SIZES, SPACING, RADIUS } from '../../theme';

const LoadingOverlay = ({ visible, message = 'Loading...', transparent = false }) => {
  const pulse = useSharedValue(1);

  React.useEffect(() => {
    if (visible) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 600 }),
          withTiming(1, { duration: 600 }),
        ),
        -1,
      );
    }
  }, [visible, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade" statusBarTranslucent>
      <View style={[styles.overlay, transparent && styles.transparentOverlay]}>
        <View style={styles.content}>
          <Animated.View style={pulseStyle}>
            <View style={styles.iconContainer}>
              <Text style={styles.emoji}>🎨</Text>
            </View>
          </Animated.View>
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.spinner} />
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  transparentOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  content: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    minWidth: 200,
  },
  iconContainer: {
    marginBottom: SPACING.base,
  },
  emoji: {
    fontSize: 48,
  },
  spinner: {
    marginBottom: SPACING.md,
  },
  message: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.text.light,
    textAlign: 'center',
  },
});

export default LoadingOverlay;
