import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  SlideInDown,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';
import { DRAWING_MODES } from '../../utils/constants';
import useDailyPrompt from '../../hooks/useDailyPrompt';
import useTheme from '../../hooks/useTheme';

const MODES = [
  {
    id: DRAWING_MODES.COLLABORATIVE,
    emoji: '\uD83C\uDFA8',
    title: 'Collaborative',
    subtitle: 'Draw together in real-time',
    description: 'Both of you draw on the same canvas at the same time. See each other\'s strokes as they appear!',
    gradient: COLORS.gradient.love,
    icon: 'people-outline',
    screen: 'CollaborativeCanvas',
  },
  {
    id: DRAWING_MODES.BLIND,
    emoji: '\uD83D\uDE48',
    title: 'Blind Mode',
    subtitle: 'Draw separately, reveal together',
    description: 'Each partner draws without seeing the other\'s work. Reveal both drawings at the same time!',
    gradient: COLORS.gradient.ocean,
    icon: 'eye-off-outline',
    screen: 'BlindDrawCanvas',
  },
  {
    id: DRAWING_MODES.TURN_BASED,
    emoji: '\uD83D\uDD04',
    title: 'Turn-Based',
    subtitle: 'Take turns drawing',
    description: 'One partner starts the drawing, then the other continues. Build on each other\'s creativity!',
    gradient: COLORS.gradient.secondary,
    icon: 'swap-horizontal-outline',
    screen: 'CollaborativeCanvas',
  },
];

/**
 * ModeCard - Beautiful card for each drawing mode with gradient background.
 */
const ModeCard = React.memo(({ mode, index, onSelect }) => {
  const handlePress = useCallback(() => {
    onSelect(mode);
  }, [mode, onSelect]);

  return (
    <Animated.View entering={FadeInDown.delay(200 + index * 120).duration(500).springify()}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handlePress}
        style={styles.cardTouchable}
      >
        <LinearGradient
          colors={mode.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          {/* Decorative circles */}
          <View style={styles.cardDecorCircle1} />
          <View style={styles.cardDecorCircle2} />

          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardEmoji}>{mode.emoji}</Text>
              <View style={styles.cardTitleSection}>
                <Text style={styles.cardTitle}>{mode.title}</Text>
                <Text style={styles.cardSubtitle}>{mode.subtitle}</Text>
              </View>
              <View style={styles.cardArrow}>
                <Icon name="arrow-forward" size={20} color={COLORS.white} />
              </View>
            </View>

            <Text style={styles.cardDescription}>{mode.description}</Text>

            <View style={styles.cardFooter}>
              <View style={styles.cardTag}>
                <Icon name={mode.icon} size={14} color={COLORS.white} />
                <Text style={styles.cardTagText}>
                  {mode.id === DRAWING_MODES.COLLABORATIVE ? '2 players' :
                   mode.id === DRAWING_MODES.BLIND ? 'Surprise!' : 'Alternating'}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

ModeCard.displayName = 'ModeCard';

/**
 * ModeSelectionScreen - Modal-style screen for choosing a drawing mode.
 *
 * Displays three beautifully styled cards for Collaborative, Blind, and
 * Turn-Based drawing modes. Optionally shows today's daily prompt at the top.
 */
const ModeSelectionScreen = ({ navigation, route }) => {
  const { darkMode, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { prompt, category, isLoading: promptLoading } = useDailyPrompt();
  const partnerName = route?.params?.partnerName || 'Partner';

  /**
   * Handle mode selection -- navigate to the appropriate canvas screen.
   */
  const handleSelectMode = useCallback(
    (mode) => {
      navigation.navigate(mode.screen, {
        mode: mode.id,
        prompt: prompt || null,
        partnerName,
      });
    },
    [navigation, prompt, partnerName],
  );

  /**
   * Navigate back to the previous screen.
   */
  const handleCancel = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  /**
   * Skip prompt and let user draw with no specific topic.
   */
  const handleSkipPrompt = useCallback(
    (mode) => {
      navigation.navigate(mode.screen, {
        mode: mode.id,
        prompt: null,
        partnerName,
      });
    },
    [navigation, partnerName],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.bg }]}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.bg} />

      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity
          style={[styles.cancelButton, { backgroundColor: colors.surface }]}
          onPress={handleCancel}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="close" size={24} color={colors.icon} />
        </TouchableOpacity>

        <View style={styles.headerTitleSection}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Choose a Mode</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>How do you want to draw?</Text>
        </View>

        {/* Spacer to balance the close button */}
        <View style={styles.headerSpacer} />
      </Animated.View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + SPACING.xl }]}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Daily Prompt Banner */}
        {prompt && !promptLoading && (
          <Animated.View entering={FadeInDown.delay(150).duration(500)} style={styles.promptBanner}>
            <LinearGradient
              colors={['#FFF5F5', '#FFF0F6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.promptGradient}
            >
              <View style={styles.promptHeader}>
                <View style={styles.promptLabelRow}>
                  <Icon name="sparkles" size={16} color={COLORS.primary} />
                  <Text style={styles.promptLabel}>Today's Prompt</Text>
                </View>
                {category && (
                  <View style={styles.promptCategoryBadge}>
                    <Text style={styles.promptCategoryText}>{category}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.promptText, { color: colors.text }]}>{prompt}</Text>
              <Text style={[styles.promptHint, { color: colors.textSecondary }]}>
                Select a mode below to draw with this prompt
              </Text>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Mode Cards */}
        <View style={styles.cardsContainer}>
          {MODES.map((mode, index) => (
            <ModeCard
              key={mode.id}
              mode={mode}
              index={index}
              onSelect={handleSelectMode}
            />
          ))}
        </View>

        {/* Free Draw Option */}
        <Animated.View entering={FadeInUp.delay(700).duration(400)}>
          <TouchableOpacity
            style={styles.freeDrawButton}
            onPress={() => handleSkipPrompt(MODES[0])}
            activeOpacity={0.7}
          >
            <Icon name="brush-outline" size={18} color={colors.textSecondary} />
            <Text style={[styles.freeDrawText, { color: colors.textSecondary }]}>Free draw without a prompt</Text>
            <Icon name="arrow-forward" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  cancelButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleSection: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
  },
  headerSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginTop: 2,
  },
  headerSpacer: {
    width: 40,
  },

  /* Scroll content */
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },

  /* Daily Prompt Banner */
  promptBanner: {
    marginBottom: SPACING.lg,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  promptGradient: {
    padding: SPACING.base,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  promptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  promptLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  promptLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  promptCategoryBadge: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  promptCategoryText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.primary,
    textTransform: 'capitalize',
  },
  promptText: {
    fontFamily: FONTS.fun.bold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
    lineHeight: 26,
  },
  promptHint: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.textSecondary.light,
    marginTop: SPACING.sm,
  },

  /* Mode Cards */
  cardsContainer: {
    gap: SPACING.base,
  },
  cardTouchable: {
    borderRadius: RADIUS.xl,
    ...SHADOWS.lg,
  },
  card: {
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    minHeight: 150,
    overflow: 'hidden',
    position: 'relative',
  },
  cardDecorCircle1: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardDecorCircle2: {
    position: 'absolute',
    bottom: -30,
    left: -10,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardContent: {
    zIndex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  cardEmoji: {
    fontSize: 40,
    marginRight: SPACING.md,
  },
  cardTitleSection: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xl,
    color: COLORS.white,
  },
  cardSubtitle: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  cardArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDescription: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  cardTagText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.white,
  },

  /* Free Draw */
  freeDrawButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  freeDrawText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.grey600,
  },
});

export default ModeSelectionScreen;
