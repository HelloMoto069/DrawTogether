import React, { useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectIsPaired, selectIsProfileComplete } from '../../store/slices/authSlice';
import { COLORS, FONTS, SIZES, SCREEN } from '../../theme';

const SplashScreen = ({ navigation }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isProfileComplete = useSelector(selectIsProfileComplete);
  const isPaired = useSelector(selectIsPaired);

  const logoScale = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(30);
  const titleOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);
  const brush1Rotate = useSharedValue(-45);
  const brush2Rotate = useSharedValue(45);

  const navigateToNext = () => {
    if (isAuthenticated) {
      if (!isProfileComplete) {
        navigation.replace('ProfileSetup');
      } else if (!isPaired) {
        navigation.replace('PairPartner');
      } else {
        navigation.replace('MainTabs');
      }
    } else {
      navigation.replace('Onboarding');
    }
  };

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 600 });
    logoScale.value = withSequence(
      withSpring(1.2, { damping: 8 }),
      withSpring(1, { damping: 12 }),
    );

    brush1Rotate.value = withDelay(300, withSpring(0, { damping: 10 }));
    brush2Rotate.value = withDelay(300, withSpring(0, { damping: 10 }));

    titleOpacity.value = withDelay(500, withTiming(1, { duration: 500 }));
    titleTranslateY.value = withDelay(500, withSpring(0, { damping: 12 }));

    taglineOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));

    const timer = setTimeout(() => {
      navigateToNext();
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const logoAnimStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const brush1Style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${brush1Rotate.value}deg` }],
  }));

  const brush2Style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${brush2Rotate.value}deg` }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  return (
    <LinearGradient
      colors={['#FF6B6B', '#FF8E53', '#FFE66D']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <Animated.View style={[styles.logoContainer, logoAnimStyle]}>
        <View style={styles.brushContainer}>
          <Animated.Text style={[styles.brushEmoji, styles.brush1, brush1Style]}>
            🖌️
          </Animated.Text>
          <Animated.Text style={[styles.brushEmoji, styles.brush2, brush2Style]}>
            🖌️
          </Animated.Text>
        </View>
        <View style={styles.heartContainer}>
          <Text style={styles.heartEmoji}>❤️</Text>
        </View>
      </Animated.View>

      <Animated.View style={titleStyle}>
        <Text style={styles.title}>Draw Together</Text>
      </Animated.View>

      <Animated.View style={taglineStyle}>
        <Text style={styles.tagline}>Create, Connect, Color Your Love</Text>
      </Animated.View>

      <View style={styles.dotsContainer}>
        <Animated.View style={[styles.dot, { backgroundColor: COLORS.white }]} />
        <Animated.View style={[styles.dot, { backgroundColor: 'rgba(255,255,255,0.5)' }]} />
        <Animated.View style={[styles.dot, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  brushContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brushEmoji: {
    fontSize: 48,
  },
  brush1: {
    marginRight: -8,
  },
  brush2: {
    marginLeft: -8,
  },
  heartContainer: {
    position: 'absolute',
    bottom: 10,
  },
  heartEmoji: {
    fontSize: 32,
  },
  title: {
    fontFamily: FONTS.heading.bold,
    fontSize: 42,
    color: COLORS.white,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontFamily: FONTS.fun.medium,
    fontSize: SIZES.lg,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginTop: 8,
  },
  dotsContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 60,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export default SplashScreen;
