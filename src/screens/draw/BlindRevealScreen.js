import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  ScrollView,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  ZoomIn,
  SlideInLeft,
  SlideInRight,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';

const CARD_WIDTH = (SCREEN.width - SPACING.xl * 2 - SPACING.md) / 2;
const CARD_HEIGHT = CARD_WIDTH * 1.3;

/**
 * ConfettiPiece - Individual confetti piece with animated falling motion.
 */
const ConfettiPiece = React.memo(({ delay, startX, color }) => {
  const translateY = useSharedValue(-50);
  const translateX = useSharedValue(startX);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withTiming(SCREEN.height + 50, {
        duration: 3000 + Math.random() * 2000,
        easing: Easing.out(Easing.quad),
      }),
    );
    translateX.value = withDelay(
      delay,
      withTiming(startX + (Math.random() - 0.5) * 120, {
        duration: 3000,
        easing: Easing.inOut(Easing.sine),
      }),
    );
    rotate.value = withDelay(
      delay,
      withTiming(360 * (Math.random() > 0.5 ? 1 : -1) * 3, {
        duration: 3000,
        easing: Easing.linear,
      }),
    );
    opacity.value = withDelay(
      delay + 2500,
      withTiming(0, { duration: 500 }),
    );
  }, [delay, startX, translateY, translateX, rotate, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.confettiPiece,
        animatedStyle,
        { backgroundColor: color },
      ]}
    />
  );
});

ConfettiPiece.displayName = 'ConfettiPiece';

/**
 * ConfettiExplosion - Renders a burst of confetti pieces.
 */
const ConfettiExplosion = React.memo(() => {
  const confettiColors = [
    COLORS.primary, COLORS.secondary, COLORS.accent,
    COLORS.purple, COLORS.pink, COLORS.orange,
    '#FF6B6B', '#FFE66D', '#4ECDC4', '#6C5CE7',
  ];

  const pieces = Array.from({ length: 40 }).map((_, i) => ({
    id: i,
    delay: Math.random() * 800,
    startX: Math.random() * SCREEN.width,
    color: confettiColors[i % confettiColors.length],
  }));

  return (
    <View style={styles.confettiContainer} pointerEvents="none">
      {pieces.map((piece) => (
        <ConfettiPiece
          key={piece.id}
          delay={piece.delay}
          startX={piece.startX}
          color={piece.color}
        />
      ))}
    </View>
  );
});

ConfettiExplosion.displayName = 'ConfettiExplosion';

/**
 * CountdownNumber - Animated countdown digit (3, 2, 1).
 */
const CountdownNumber = React.memo(({ number, onComplete }) => {
  const scale = useSharedValue(0.2);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.2, { duration: 300, easing: Easing.out(Easing.back) }),
      withTiming(1, { duration: 200 }),
      withDelay(200, withTiming(0.5, { duration: 200 })),
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 200 }),
      withDelay(400, withTiming(0, {
        duration: 200,
      })),
    );

    const timeout = setTimeout(() => {
      if (onComplete) onComplete();
    }, 800);

    return () => clearTimeout(timeout);
  }, [number, scale, opacity, onComplete]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.countdownItem, animatedStyle]}>
      <Text style={styles.countdownNumber}>{number}</Text>
    </Animated.View>
  );
});

CountdownNumber.displayName = 'CountdownNumber';

/**
 * BlindRevealScreen - Beautiful reveal animation showing both partners'
 * blind drawings side by side with countdown, confetti, and merge effects.
 */
const BlindRevealScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();

  const myImageUrl = route?.params?.myImageUrl || '';
  const partnerImageUrl = route?.params?.partnerImageUrl || '';
  const promptText = route?.params?.prompt || null;
  const partnerName = route?.params?.partnerName || 'Partner';
  const myTimeSpent = route?.params?.myTimeSpent || 0;

  const [phase, setPhase] = useState('countdown');
  const [countdownValue, setCountdownValue] = useState(3);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showMerged, setShowMerged] = useState(false);

  // Animation values for merge
  const mergeProgress = useSharedValue(0);
  const leftCardX = useSharedValue(0);
  const rightCardX = useSharedValue(0);

  /**
   * Countdown sequence: 3 -> 2 -> 1 -> "Reveal!" -> show drawings.
   */
  const handleCountdownComplete = useCallback(() => {
    if (countdownValue > 1) {
      setCountdownValue((prev) => prev - 1);
    } else {
      // Show "Reveal!" text briefly, then transition to reveal phase
      setPhase('reveal_text');
      setTimeout(() => {
        setPhase('revealed');
        setShowConfetti(true);
      }, 1200);
    }
  }, [countdownValue]);

  /**
   * Merge animation: slide both drawings toward center and overlay.
   */
  const handleMerge = useCallback(() => {
    setShowMerged(true);
    const targetX = SCREEN.width / 4;
    leftCardX.value = withSpring(targetX - SPACING.md, { damping: 15, stiffness: 100 });
    rightCardX.value = withSpring(-targetX + SPACING.md, { damping: 15, stiffness: 100 });
    mergeProgress.value = withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) });
  }, [leftCardX, rightCardX, mergeProgress]);

  /**
   * Un-merge: return to side-by-side view.
   */
  const handleUnmerge = useCallback(() => {
    setShowMerged(false);
    leftCardX.value = withSpring(0, { damping: 15, stiffness: 100 });
    rightCardX.value = withSpring(0, { damping: 15, stiffness: 100 });
    mergeProgress.value = withTiming(0, { duration: 500 });
  }, [leftCardX, rightCardX, mergeProgress]);

  /**
   * Navigate to the gallery save/share flow.
   */
  const handleSaveToGallery = useCallback(() => {
    navigation.navigate('DrawingComplete', {
      imageUrl: myImageUrl,
      partnerImageUrl,
      mode: 'blind',
      prompt: promptText,
      timeSpent: myTimeSpent,
    });
  }, [navigation, myImageUrl, partnerImageUrl, promptText, myTimeSpent]);

  /**
   * Share the reveal.
   */
  const handleShare = useCallback(async () => {
    try {
      const Share = require('react-native-share').default;
      await Share.open({
        title: 'Our Blind Drawing Reveal!',
        message: promptText
          ? `We drew "${promptText}" without seeing each other's work!`
          : 'Check out our blind drawing reveal!',
        urls: [myImageUrl, partnerImageUrl].filter(Boolean),
      });
    } catch (error) {
      // User cancelled or share failed silently
    }
  }, [myImageUrl, partnerImageUrl, promptText]);

  /**
   * Start a new drawing.
   */
  const handleDrawAgain = useCallback(() => {
    navigation.replace('ModeSelection');
  }, [navigation]);

  /**
   * Navigate back.
   */
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const leftAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: leftCardX.value }],
  }));

  const rightAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: rightCardX.value }],
  }));

  const mergedOpacity = useAnimatedStyle(() => ({
    opacity: mergeProgress.value,
  }));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background.dark} />

      <LinearGradient
        colors={COLORS.gradient.night}
        style={styles.background}
      >
        {/* Confetti */}
        {showConfetti && <ConfettiExplosion />}

        {/* Countdown Phase */}
        {phase === 'countdown' && (
          <View style={styles.countdownContainer}>
            <Text style={styles.countdownLabel}>Get Ready...</Text>
            <CountdownNumber
              key={countdownValue}
              number={countdownValue}
              onComplete={handleCountdownComplete}
            />
          </View>
        )}

        {/* Reveal Text Phase */}
        {phase === 'reveal_text' && (
          <Animated.View entering={ZoomIn.duration(500).springify()} style={styles.revealTextContainer}>
            <Text style={styles.revealText}>Reveal!</Text>
            <Text style={styles.revealEmoji}>{'\uD83C\uDF89'}</Text>
          </Animated.View>
        )}

        {/* Revealed Phase */}
        {phase === 'revealed' && (
          <ScrollView
            contentContainerStyle={[styles.revealedContent, { paddingBottom: insets.bottom + SPACING.xl }]}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.revealHeader}>
              <TouchableOpacity
                style={styles.backBtn}
                onPress={handleBack}
                activeOpacity={0.7}
              >
                <Icon name="arrow-back" size={22} color={COLORS.white} />
              </TouchableOpacity>

              <View style={styles.revealTitleSection}>
                <Text style={styles.revealTitle}>The Big Reveal!</Text>
                {promptText && (
                  <Text style={styles.revealPrompt}>Prompt: "{promptText}"</Text>
                )}
              </View>

              <View style={styles.backBtnPlaceholder} />
            </Animated.View>

            {/* Drawings Side by Side */}
            <View style={styles.drawingsRow}>
              {/* My Drawing */}
              <Animated.View
                entering={SlideInLeft.delay(400).duration(600).springify()}
                style={[styles.drawingCard, leftAnimatedStyle]}
              >
                <View style={styles.drawingImageContainer}>
                  {myImageUrl ? (
                    <Image
                      source={{ uri: myImageUrl }}
                      style={styles.drawingImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.drawingPlaceholder}>
                      <Icon name="image-outline" size={32} color={COLORS.grey400} />
                    </View>
                  )}
                </View>
                <Text style={styles.drawingLabel}>You</Text>
              </Animated.View>

              {/* Partner Drawing */}
              <Animated.View
                entering={SlideInRight.delay(400).duration(600).springify()}
                style={[styles.drawingCard, rightAnimatedStyle]}
              >
                <View style={styles.drawingImageContainer}>
                  {partnerImageUrl ? (
                    <Image
                      source={{ uri: partnerImageUrl }}
                      style={styles.drawingImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.drawingPlaceholder}>
                      <Icon name="image-outline" size={32} color={COLORS.grey400} />
                    </View>
                  )}
                </View>
                <Text style={styles.drawingLabel}>{partnerName}</Text>
              </Animated.View>
            </View>

            {/* Merge / Unmerge Button */}
            <Animated.View entering={FadeInUp.delay(800).duration(400)}>
              <TouchableOpacity
                style={styles.mergeButton}
                onPress={showMerged ? handleUnmerge : handleMerge}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={COLORS.gradient.aurora}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.mergeButtonGradient}
                >
                  <Icon
                    name={showMerged ? 'git-compare-outline' : 'git-merge-outline'}
                    size={20}
                    color={COLORS.white}
                  />
                  <Text style={styles.mergeButtonText}>
                    {showMerged ? 'Split Apart' : 'Merge Drawings'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Merged Preview */}
            {showMerged && (
              <Animated.View entering={FadeIn.delay(300).duration(500)} style={styles.mergedContainer}>
                <View style={styles.mergedCanvas}>
                  {myImageUrl && (
                    <Image
                      source={{ uri: myImageUrl }}
                      style={[styles.mergedImage, { opacity: 0.6 }]}
                      resizeMode="cover"
                    />
                  )}
                  {partnerImageUrl && (
                    <Image
                      source={{ uri: partnerImageUrl }}
                      style={[styles.mergedImage, styles.mergedImageOverlay, { opacity: 0.6 }]}
                      resizeMode="cover"
                    />
                  )}
                </View>
                <Text style={styles.mergedLabel}>Combined Masterpiece</Text>
              </Animated.View>
            )}

            {/* Action Buttons */}
            <Animated.View entering={FadeInUp.delay(1000).duration(500)} style={styles.actionsGrid}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleSaveToGallery}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={COLORS.gradient.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionButtonInner}
                >
                  <Icon name="images-outline" size={22} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Save to Gallery</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => {
                  Alert.alert('Set as Wallpaper', 'This will set the merged drawing as your couple wallpaper!');
                }}
                activeOpacity={0.8}
              >
                <View style={styles.actionButtonOutline}>
                  <Icon name="phone-portrait-outline" size={22} color={COLORS.purple} />
                  <Text style={styles.actionButtonOutlineText}>Set Wallpaper</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleShare}
                activeOpacity={0.8}
              >
                <View style={styles.actionButtonOutline}>
                  <Icon name="share-social-outline" size={22} color={COLORS.secondary} />
                  <Text style={[styles.actionButtonOutlineText, { color: COLORS.secondary }]}>Share</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleDrawAgain}
                activeOpacity={0.8}
              >
                <View style={styles.actionButtonOutline}>
                  <Icon name="refresh-outline" size={22} color={COLORS.orange} />
                  <Text style={[styles.actionButtonOutlineText, { color: COLORS.orange }]}>Draw Again</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        )}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.dark,
  },
  background: {
    flex: 1,
  },

  /* Countdown */
  countdownContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownLabel: {
    fontFamily: FONTS.fun.bold,
    fontSize: SIZES.xxl,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: SPACING.xl,
  },
  countdownItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownNumber: {
    fontFamily: FONTS.heading.bold,
    fontSize: 120,
    color: COLORS.white,
    textShadowColor: COLORS.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },

  /* Reveal text */
  revealTextContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  revealText: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.hero,
    color: COLORS.white,
    textShadowColor: COLORS.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 40,
  },
  revealEmoji: {
    fontSize: 64,
    marginTop: SPACING.base,
  },

  /* Confetti */
  confettiContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
  confettiPiece: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 2,
  },

  /* Revealed Phase */
  revealedContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.base,
  },

  /* Header */
  revealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPlaceholder: {
    width: 40,
  },
  revealTitleSection: {
    flex: 1,
    alignItems: 'center',
  },
  revealTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xxl,
    color: COLORS.white,
  },
  revealPrompt: {
    fontFamily: FONTS.fun.medium,
    fontSize: SIZES.sm,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: SPACING.xs,
    textAlign: 'center',
  },

  /* Drawings row */
  drawingsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  drawingCard: {
    width: CARD_WIDTH,
    alignItems: 'center',
  },
  drawingImageContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    ...SHADOWS.lg,
  },
  drawingImage: {
    width: '100%',
    height: '100%',
  },
  drawingPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.grey100,
  },
  drawingLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.white,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },

  /* Merge button */
  mergeButton: {
    alignSelf: 'center',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.lg,
  },
  mergeButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  mergeButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },

  /* Merged view */
  mergedContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  mergedCanvas: {
    width: SCREEN.width - SPACING.xl * 2,
    height: (SCREEN.width - SPACING.xl * 2) * 0.7,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    position: 'relative',
    ...SHADOWS.xl,
  },
  mergedImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  mergedImageOverlay: {
    // Second image overlaps on top of the first
  },
  mergedLabel: {
    fontFamily: FONTS.fun.bold,
    fontSize: SIZES.base,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: SPACING.md,
  },

  /* Actions grid */
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  actionButton: {
    width: (SCREEN.width - SPACING.lg * 2 - SPACING.md) / 2,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  actionButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    gap: SPACING.sm,
  },
  actionButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.white,
  },
  actionButtonOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    gap: SPACING.sm,
  },
  actionButtonOutlineText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.purple,
  },
});

export default BlindRevealScreen;
