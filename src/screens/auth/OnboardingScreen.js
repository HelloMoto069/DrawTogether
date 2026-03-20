import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  interpolate,
  Extrapolation,
  withSpring,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SCREEN } from '../../theme';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '🎨',
    subEmojis: ['🖌️', '❤️', '🖌️'],
    title: 'Draw Together',
    description: 'Create beautiful art with your partner on a shared canvas in real-time. Watch each other draw, stroke by stroke.',
    gradient: ['#FF6B6B', '#FF8E53'],
  },
  {
    id: '2',
    emoji: '🖼️',
    subEmojis: ['📱', '✨', '💝'],
    title: 'Set Wallpapers',
    description: 'Create custom wallpapers for each other\'s phones. Draw surprise messages that appear on your partner\'s screen.',
    gradient: ['#4ECDC4', '#44B09E'],
  },
  {
    id: '3',
    emoji: '🌟',
    subEmojis: ['📸', '💕', '🏆'],
    title: 'Share & Collect',
    description: 'Build your couple gallery, maintain streaks, and share your collaborative masterpieces with the world.',
    gradient: ['#6C5CE7', '#A29BFE'],
  },
];

const OnboardingScreen = ({ navigation }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.replace('Login');
    }
  };

  const handleSkip = () => {
    navigation.replace('Login');
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems[0]) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const renderSlide = ({ item, index }) => {
    return (
      <View style={styles.slide}>
        <View style={styles.illustrationContainer}>
          <View style={styles.subEmojisRow}>
            {item.subEmojis.map((emoji, i) => (
              <Text key={i} style={styles.subEmoji}>{emoji}</Text>
            ))}
          </View>
          <Text style={styles.mainEmoji}>{item.emoji}</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.slideTitle}>{item.title}</Text>
          <Text style={styles.slideDescription}>{item.description}</Text>
        </View>
      </View>
    );
  };

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {SLIDES.map((_, index) => {
        const DotComponent = () => {
          const dotStyle = useAnimatedStyle(() => {
            const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
            const dotWidth = interpolate(scrollX.value, inputRange, [8, 28, 8], Extrapolation.CLAMP);
            const opacity = interpolate(scrollX.value, inputRange, [0.4, 1, 0.4], Extrapolation.CLAMP);

            return { width: dotWidth, opacity };
          });

          return <Animated.View key={index} style={[styles.dot, dotStyle]} />;
        };

        return <DotComponent key={index} />;
      })}
    </View>
  );

  return (
    <LinearGradient
      colors={SLIDES[currentIndex]?.gradient || SLIDES[0].gradient}
      style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
      />

      {renderDots()}

      <View style={styles.footer}>
        <TouchableOpacity onPress={handleNext} activeOpacity={0.8} style={styles.nextButton}>
          <View style={styles.nextButtonInner}>
            <Text style={styles.nextButtonText}>
              {currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
            </Text>
            <Text style={styles.nextButtonArrow}>
              {currentIndex === SLIDES.length - 1 ? '🎨' : '→'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING.xl,
    paddingTop: 50,
  },
  skipButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.base,
  },
  skipText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.base,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxl,
  },
  illustrationContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxxl,
  },
  mainEmoji: {
    fontSize: 100,
    textAlign: 'center',
  },
  subEmojisRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  subEmoji: {
    fontSize: 32,
  },
  textContainer: {
    alignItems: 'center',
  },
  slideTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: 32,
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  slideDescription: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: SPACING.lg,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xxl,
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
  },
  footer: {
    paddingHorizontal: SPACING.xxl,
    paddingBottom: 40,
  },
  nextButton: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.base,
    overflow: 'hidden',
  },
  nextButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    gap: SPACING.sm,
  },
  nextButtonText: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.primary,
  },
  nextButtonArrow: {
    fontSize: SIZES.lg,
    color: COLORS.primary,
  },
});

export default OnboardingScreen;
