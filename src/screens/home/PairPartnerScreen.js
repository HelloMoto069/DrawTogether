import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
  BounceIn,
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withRepeat,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import Share from 'react-native-share';
import {
  selectUser,
  selectUserProfile,
  updateUserProfile,
  skipPairing,
} from '../../store/slices/authSlice';
import {
  pairWithPartner,
  selectIsPairing,
  selectCoupleError,
  clearCoupleError,
} from '../../store/slices/coupleSlice';
import Button from '../../components/common/Button';
import {
  COLORS,
  FONTS,
  SIZES,
  SPACING,
  RADIUS,
  SHADOWS,
  SCREEN,
} from '../../theme';
import useTheme from '../../hooks/useTheme';

const CODE_LENGTH = 6;

/**
 * Confetti particle component for the success celebration animation.
 */
const ConfettiPiece = ({ index, color, delay }) => {
  const translateY = useSharedValue(-20);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const rotation = useSharedValue(0);

  useEffect(() => {
    const randomX = (Math.random() - 0.5) * SCREEN.width * 0.8;
    translateY.value = withDelay(
      delay,
      withTiming(SCREEN.height * 0.6, { duration: 2500 }),
    );
    translateX.value = withDelay(delay, withTiming(randomX, { duration: 2500 }));
    opacity.value = withDelay(
      delay + 1800,
      withTiming(0, { duration: 700 }),
    );
    rotation.value = withDelay(
      delay,
      withRepeat(withTiming(360, { duration: 1000 }), -1, false),
    );
  }, [delay, translateY, translateX, opacity, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.confettiPiece,
        {
          backgroundColor: color,
          left: SCREEN.width * 0.5,
          top: -10,
          width: 8 + Math.random() * 6,
          height: 8 + Math.random() * 6,
          borderRadius: Math.random() > 0.5 ? 50 : 2,
        },
        animatedStyle,
      ]}
    />
  );
};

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
];

const PairPartnerScreen = ({ navigation, route }) => {
  const { darkMode, colors } = useTheme();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const isPairing = useSelector(selectIsPairing);
  const coupleError = useSelector(selectCoupleError);

  const initialPartnerCode = route?.params?.partnerCode || '';

  const [digits, setDigits] = useState(
    initialPartnerCode
      ? initialPartnerCode.split('').concat(Array(CODE_LENGTH).fill('')).slice(0, CODE_LENGTH)
      : Array(CODE_LENGTH).fill(''),
  );
  const [copied, setCopied] = useState(false);
  const [pairingSuccess, setPairingSuccess] = useState(false);
  const [partnerName, setPartnerName] = useState('');

  const inputRefs = useRef([]);
  const codeCardScale = useSharedValue(1);

  const myPairCode = userProfile?.pairCode || '------';

  // Pulse animation for the code card
  const codeCardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: codeCardScale.value }],
  }));

  const handleDigitChange = useCallback(
    (text, index) => {
      const sanitized = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const newDigits = [...digits];

      if (sanitized.length === 0) {
        newDigits[index] = '';
        setDigits(newDigits);
        return;
      }

      // Handle paste of full code
      if (sanitized.length > 1) {
        const chars = sanitized.slice(0, CODE_LENGTH).split('');
        const pasted = Array(CODE_LENGTH).fill('');
        chars.forEach((char, i) => {
          if (i < CODE_LENGTH) pasted[i] = char;
        });
        setDigits(pasted);
        const lastIndex = Math.min(chars.length, CODE_LENGTH) - 1;
        inputRefs.current[lastIndex]?.focus();
        return;
      }

      newDigits[index] = sanitized[0];
      setDigits(newDigits);

      // Auto-focus next input
      if (index < CODE_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [digits],
  );

  const handleKeyPress = useCallback(
    (e, index) => {
      if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        setDigits(newDigits);
      }
    },
    [digits],
  );

  const enteredCode = digits.join('');
  const isCodeComplete = enteredCode.length === CODE_LENGTH;

  const handleCopyCode = useCallback(() => {
    Clipboard.setString(myPairCode);
    setCopied(true);
    codeCardScale.value = withSequence(
      withSpring(1.05, { damping: 4 }),
      withSpring(1, { damping: 8 }),
    );
    setTimeout(() => setCopied(false), 2000);
  }, [myPairCode, codeCardScale]);

  const handleShareCode = useCallback(async () => {
    try {
      await Share.open({
        title: 'Draw Together - Pair Code',
        message: `Join me on Draw Together! Use my pair code: ${myPairCode} to connect with me and start drawing together.`,
      });
    } catch (err) {
      // User cancelled share
      if (err?.message !== 'User did not share') {
        console.warn('[PairPartner] Share failed:', err.message);
      }
    }
  }, [myPairCode]);

  const handleSubmitPairing = useCallback(() => {
    if (!isCodeComplete) return;

    dispatch(clearCoupleError());
    dispatch(
      pairWithPartner({ myUserId: user.uid, partnerCode: enteredCode }),
    ).then((result) => {
      if (result.meta.requestStatus === 'fulfilled') {
        const payload = result.payload;
        setPartnerName(payload.partnerName || 'Your Partner');
        setPairingSuccess(true);

        dispatch(
          updateUserProfile({
            partnerId: payload.partnerId,
            coupleId: payload.coupleId,
          }),
        );

        // Navigate after showing success
        setTimeout(() => {
          navigation.replace('MainTabs');
        }, 3000);
      }
    });
  }, [isCodeComplete, enteredCode, user?.uid, dispatch, navigation]);

  const handleSkip = useCallback(() => {
    dispatch(skipPairing());
  }, [dispatch]);

  // Success view with confetti
  if (pairingSuccess) {
    return (
      <LinearGradient
        colors={darkMode ? [colors.bg, colors.bg, colors.bg] : ['#FFF5F5', '#F0F5FF', '#F5FFF0']}
        style={styles.container}>
        <StatusBar
          barStyle={colors.statusBar}
          backgroundColor={colors.bg}
        />

        {/* Confetti */}
        <View style={styles.confettiContainer} pointerEvents="none">
          {Array.from({ length: 30 }).map((_, i) => (
            <ConfettiPiece
              key={i}
              index={i}
              color={CONFETTI_COLORS[i % CONFETTI_COLORS.length]}
              delay={i * 80}
            />
          ))}
        </View>

        <View style={styles.successContent}>
          <Animated.View entering={BounceIn.delay(200).duration(800)}>
            <Text style={styles.successEmoji}>🎉</Text>
          </Animated.View>
          <Animated.Text
            entering={FadeInDown.delay(600).duration(500)}
            style={[styles.successTitle, { color: colors.text }]}>
            You're Paired!
          </Animated.Text>
          <Animated.Text
            entering={FadeInDown.delay(800).duration(500)}
            style={[styles.successSubtitle, { color: colors.textSecondary }]}>
            You and {partnerName} are now connected.{'\n'}Let the drawing begin!
          </Animated.Text>
          <Animated.View
            entering={ZoomIn.delay(1000).duration(500)}
            style={styles.successHearts}>
            <Text style={styles.heartsText}>💕</Text>
          </Animated.View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={darkMode ? [colors.bg, colors.bg, colors.bg] : [COLORS.background.light, '#FFF5F5', '#F5F0FF']}
      style={styles.container}>
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.bg}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* Header */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(600)}
            style={styles.headerSection}>
            <Text style={styles.emoji}>💑</Text>
            <Text style={[styles.title, { color: colors.text }]}>Pair With Partner</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Connect with your partner to start drawing together
            </Text>
          </Animated.View>

          {/* My Code Card */}
          <Animated.View
            entering={FadeInDown.delay(400).duration(600)}
            style={[styles.myCodeCard, { backgroundColor: colors.card }]}>
            <Animated.View style={codeCardAnimStyle}>
              <LinearGradient
                colors={COLORS.gradient.love}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.myCodeGradient}>
                <Text style={styles.myCodeLabel}>Your Pair Code</Text>
                <Text style={styles.myCodeText}>{myPairCode}</Text>
                <Text style={styles.myCodeHint}>
                  Share this with your partner
                </Text>
              </LinearGradient>
            </Animated.View>

            <View style={styles.codeActions}>
              <TouchableOpacity
                style={[styles.codeActionButton, { backgroundColor: colors.surface, borderColor: colors.border }, copied && styles.codeActionButtonActive]}
                onPress={handleCopyCode}
                activeOpacity={0.7}>
                <Icon
                  name={copied ? 'checkmark-circle' : 'copy-outline'}
                  size={20}
                  color={copied ? COLORS.success : COLORS.primary}
                />
                <Text
                  style={[
                    styles.codeActionText,
                    { color: colors.text },
                    copied && styles.codeActionTextActive,
                  ]}>
                  {copied ? 'Copied!' : 'Copy Code'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.codeActionButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={handleShareCode}
                activeOpacity={0.7}>
                <Icon
                  name="share-social-outline"
                  size={20}
                  color={COLORS.purple}
                />
                <Text style={[styles.codeActionText, { color: colors.text }]}>Share</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Divider */}
          <Animated.View
            entering={FadeInDown.delay(500).duration(600)}
            style={styles.dividerContainer}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <View style={[styles.dividerCircle, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Icon name="swap-horizontal" size={18} color={colors.icon} />
            </View>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </Animated.View>

          {/* Enter Partner Code */}
          <Animated.View
            entering={FadeInDown.delay(600).duration(600)}
            style={[styles.enterCodeCard, { backgroundColor: colors.card }]}>
            <View style={styles.enterCodeHeader}>
              <Icon
                name="keypad-outline"
                size={22}
                color={COLORS.secondary}
              />
              <Text style={[styles.enterCodeTitle, { color: colors.text }]}>Enter Partner's Code</Text>
            </View>
            <Text style={[styles.enterCodeDescription, { color: colors.textSecondary }]}>
              Ask your partner for their 6-digit pair code
            </Text>

            <View style={styles.digitInputsRow}>
              {Array.from({ length: CODE_LENGTH }).map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.digitInputWrapper,
                    { backgroundColor: colors.inputBg, borderColor: colors.border },
                    digits[index] ? styles.digitInputWrapperFilled : null,
                  ]}>
                  <TextInput
                    ref={(ref) => {
                      inputRefs.current[index] = ref;
                    }}
                    style={[styles.digitInput, { color: colors.text }]}
                    value={digits[index]}
                    onChangeText={(text) => handleDigitChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    maxLength={index === 0 ? CODE_LENGTH : 1}
                    autoCapitalize="characters"
                    keyboardType={Platform.OS === 'ios' ? 'default' : 'visible-password'}
                    selectTextOnFocus
                  />
                </View>
              ))}
            </View>

            {/* Error */}
            {coupleError && (
              <Animated.View
                entering={FadeInDown.duration(300)}
                style={styles.errorContainer}>
                <Icon name="alert-circle" size={16} color={COLORS.error} />
                <Text style={styles.errorText}>{coupleError}</Text>
              </Animated.View>
            )}

            <Button
              title="Connect with Partner"
              onPress={handleSubmitPairing}
              variant="primary"
              size="large"
              gradient
              gradientColors={COLORS.gradient.secondary}
              fullWidth
              loading={isPairing}
              disabled={!isCodeComplete || isPairing}
              icon="people-outline"
              style={styles.pairButton}
            />
          </Animated.View>

          {/* Skip */}
          <Animated.View
            entering={FadeInUp.delay(800).duration(600)}
            style={styles.skipSection}>
            <TouchableOpacity
              style={styles.skipButton}
              onPress={handleSkip}
              activeOpacity={0.7}>
              <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip for now</Text>
              <Icon
                name="arrow-forward"
                size={16}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
            <Text style={styles.skipHint}>
              You can pair with your partner from Settings anytime
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  emoji: {
    fontSize: 52,
    marginBottom: SPACING.sm,
  },
  title: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xxl,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
    lineHeight: 20,
  },

  // My Code Card
  myCodeCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    ...SHADOWS.md,
  },
  myCodeGradient: {
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.base,
    alignItems: 'center',
  },
  myCodeLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.white + 'CC',
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  myCodeText: {
    fontFamily: FONTS.heading.bold,
    fontSize: 44,
    color: COLORS.white,
    letterSpacing: 10,
  },
  myCodeHint: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.white + 'AA',
    marginTop: SPACING.sm,
  },
  codeActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.base,
    marginTop: SPACING.base,
  },
  codeActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.base,
    backgroundColor: COLORS.grey50,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },
  codeActionButtonActive: {
    backgroundColor: COLORS.success + '15',
    borderColor: COLORS.success + '40',
  },
  codeActionText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.text.light,
  },
  codeActionTextActive: {
    color: COLORS.success,
  },

  // Divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.grey200,
  },
  dividerCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },

  // Enter Code Card
  enterCodeCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    ...SHADOWS.sm,
  },
  enterCodeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  enterCodeTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
  },
  enterCodeDescription: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginBottom: SPACING.lg,
  },
  digitInputsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.base,
  },
  digitInputWrapper: {
    width: (SCREEN.width - SPACING.xl * 2 - SPACING.base * 2 - SPACING.sm * 5) / 6,
    maxWidth: 52,
    aspectRatio: 0.85,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.grey50,
    borderWidth: 2,
    borderColor: COLORS.grey200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitInputWrapperFilled: {
    borderColor: COLORS.secondary,
    backgroundColor: COLORS.secondary + '08',
  },
  digitInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xxl,
    color: COLORS.text.light,
    padding: 0,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.error + '10',
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.base,
  },
  errorText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.error,
    flex: 1,
  },
  pairButton: {
    marginTop: SPACING.xs,
  },

  // Skip
  skipSection: {
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.base,
  },
  skipText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
  },
  skipHint: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.grey400,
    marginTop: SPACING.xs,
  },

  // Success
  confettiContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  confettiPiece: {
    position: 'absolute',
  },
  successContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxl,
  },
  successEmoji: {
    fontSize: 80,
    marginBottom: SPACING.lg,
  },
  successTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: 32,
    color: COLORS.text.light,
    marginBottom: SPACING.md,
  },
  successSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.lg,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
    lineHeight: 26,
  },
  successHearts: {
    marginTop: SPACING.xxl,
  },
  heartsText: {
    fontSize: 48,
  },
});

export default PairPartnerScreen;
