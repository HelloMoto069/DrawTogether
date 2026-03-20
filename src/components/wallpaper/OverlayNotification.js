import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';

const OverlayNotification = ({ visible, partnerName, onPress, onDismiss, autoHide = 5000 }) => {
  const translateY = useSharedValue(-100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { damping: 12 });
      opacity.value = withTiming(1, { duration: 300 });

      if (autoHide && onDismiss) {
        const timer = setTimeout(() => {
          translateY.value = withTiming(-100, { duration: 300 });
          opacity.value = withTiming(0, { duration: 300 });
          setTimeout(onDismiss, 300);
        }, autoHide);
        return () => clearTimeout(timer);
      }
    } else {
      translateY.value = withTiming(-100, { duration: 300 });
      opacity.value = withTiming(0, { duration: 300 });
    }
  }, [visible, autoHide, onDismiss, translateY, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <TouchableOpacity
        style={styles.content}
        onPress={onPress}
        activeOpacity={0.8}>
        <View style={styles.iconContainer}>
          <Icon name="brush" size={20} color={COLORS.white} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Wallpaper Update!</Text>
          <Text style={styles.message}>
            {partnerName || 'Your partner'} is drawing on your wallpaper
          </Text>
        </View>
        <TouchableOpacity style={styles.viewButton} onPress={onPress}>
          <Text style={styles.viewButtonText}>View</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: SPACING.base,
    right: SPACING.base,
    zIndex: 1000,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.base,
    padding: SPACING.md,
    ...SHADOWS.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.text.light,
  },
  message: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginTop: 2,
  },
  viewButton: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  viewButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },
});

export default OverlayNotification;
