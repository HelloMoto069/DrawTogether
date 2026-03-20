import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
  BounceIn,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import {
  selectCoupleData,
  selectPartnerProfile,
} from '../../store/slices/coupleSlice';
import { selectUserProfile } from '../../store/slices/authSlice';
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

const CARD_GAP = SPACING.md;
const CARD_WIDTH = (SCREEN.width - SPACING.xl * 2 - CARD_GAP) / 2;

/**
 * Animated number counter that increments from 0 to the target value.
 */
const AnimatedCounter = ({ target, duration = 1500, style, suffix = '', prefix = '' }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (target === 0) {
      setDisplayValue(0);
      return;
    }
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      setDisplayValue(current);
      if (progress >= 1) {
        clearInterval(interval);
        setDisplayValue(target);
      }
    }, 16);
    return () => clearInterval(interval);
  }, [target, duration]);

  return (
    <Text style={style || styles.bigStatNumber}>
      {prefix}{displayValue.toLocaleString()}{suffix}
    </Text>
  );
};

/**
 * Large stat card with icon, animated counter, and label.
 */
const LargeStatCard = ({ icon, label, value, suffix, color, gradient, delay, wide, colors }) => {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(500).springify()}
      style={[styles.largeStatCard, wide && styles.largeStatCardWide]}>
      {gradient ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.largeStatGradient}>
          <View style={[styles.largeStatIcon, { backgroundColor: COLORS.white + '25' }]}>
            <Icon name={icon} size={24} color={COLORS.white} />
          </View>
          <AnimatedCounter
            target={value}
            suffix={suffix || ''}
            style={[styles.bigStatNumber, { color: COLORS.white }]}
          />
          <Text style={[styles.largeStatLabel, { color: COLORS.white + 'CC' }]}>{label}</Text>
        </LinearGradient>
      ) : (
        <View style={[styles.largeStatInner, colors && { backgroundColor: colors.card }]}>
          <View style={[styles.largeStatIcon, { backgroundColor: (color || COLORS.primary) + '15' }]}>
            <Icon name={icon} size={24} color={color || COLORS.primary} />
          </View>
          <AnimatedCounter target={value} suffix={suffix || ''} style={colors ? [styles.bigStatNumber, { color: colors.text }] : undefined} />
          <Text style={[styles.largeStatLabel, colors && { color: colors.textSecondary }]}>{label}</Text>
        </View>
      )}
    </Animated.View>
  );
};

/**
 * Bar chart visualization showing activity by day of week using View heights.
 */
const DayOfWeekChart = ({ data, delay, colors }) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxValue = Math.max(...data, 1);
  const maxBarHeight = 100;

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(500)}
      style={[styles.chartCard, colors && { backgroundColor: colors.card }]}>
      <View style={styles.chartHeader}>
        <View style={[styles.chartIconCircle, { backgroundColor: COLORS.purple + '15' }]}>
          <Icon name="bar-chart" size={20} color={COLORS.purple} />
        </View>
        <Text style={[styles.chartTitle, colors && { color: colors.text }]}>Most Active Day</Text>
      </View>
      <View style={styles.barChartContainer}>
        {data.map((value, index) => {
          const barHeight = (value / maxValue) * maxBarHeight;
          const isMax = value === maxValue && value > 0;
          return (
            <Animated.View
              key={days[index]}
              entering={FadeInUp.delay(delay + 100 + index * 80).duration(400)}
              style={styles.barColumn}>
              <View style={styles.barWrapper}>
                <Animated.View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(barHeight, 4),
                    },
                  ]}>
                  <LinearGradient
                    colors={isMax ? COLORS.gradient.love : [COLORS.grey300, COLORS.grey200]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={styles.barFill}
                  />
                </Animated.View>
              </View>
              <Text
                style={[
                  styles.barDayLabel,
                  colors && { color: colors.textSecondary },
                  isMax && { color: COLORS.primary, fontFamily: FONTS.body.bold },
                ]}>
                {days[index]}
              </Text>
              {isMax && (
                <View style={styles.mostActiveIndicator}>
                  <Text style={styles.mostActiveText}>{value}</Text>
                </View>
              )}
            </Animated.View>
          );
        })}
      </View>
    </Animated.View>
  );
};

/**
 * Displays a row of color circles for favorite colors.
 */
const FavoriteColors = ({ colors: colorData, delay, themeColors }) => {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(500)}
      style={[styles.colorsCard, themeColors && { backgroundColor: themeColors.card }]}>
      <View style={styles.chartHeader}>
        <View style={[styles.chartIconCircle, { backgroundColor: COLORS.pink + '15' }]}>
          <Icon name="color-palette" size={20} color={COLORS.pink} />
        </View>
        <Text style={[styles.chartTitle, themeColors && { color: themeColors.text }]}>Favorite Colors</Text>
      </View>
      <View style={styles.colorsRow}>
        {colorData.map((item, index) => (
          <Animated.View
            key={`${item.color}-${index}`}
            entering={ZoomIn.delay(delay + 100 + index * 100).duration(400)}
            style={styles.colorItem}>
            <View style={[styles.colorCircle, { backgroundColor: item.color }]}>
              <View style={styles.colorCircleInner} />
            </View>
            <Text style={[styles.colorUsageText, themeColors && { color: themeColors.textSecondary }]}>{item.count}</Text>
          </Animated.View>
        ))}
      </View>
    </Animated.View>
  );
};

/**
 * Milestone badge component. Glows when achieved, grey when not.
 */
const MilestoneBadge = ({ milestone, achieved, delay, colors }) => {
  return (
    <Animated.View
      entering={achieved ? BounceIn.delay(delay).duration(600) : FadeInDown.delay(delay).duration(400)}
      style={[styles.milestoneBadge, !achieved && styles.milestoneBadgeInactive]}>
      {achieved ? (
        <LinearGradient
          colors={milestone.gradient || COLORS.gradient.love}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.milestoneGradient}>
          <Text style={styles.milestoneEmoji}>{milestone.emoji}</Text>
          <Text style={styles.milestoneDaysAchieved}>{milestone.label}</Text>
          <Text style={styles.milestoneNameAchieved}>{milestone.name}</Text>
        </LinearGradient>
      ) : (
        <View style={[styles.milestoneInner, colors && { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.milestoneEmoji, { opacity: 0.3 }]}>{milestone.emoji}</Text>
          <Text style={[styles.milestoneDays, colors && { color: colors.textSecondary }]}>{milestone.label}</Text>
          <Text style={[styles.milestoneName, colors && { color: colors.textSecondary }]}>{milestone.name}</Text>
        </View>
      )}
    </Animated.View>
  );
};

const MILESTONES = [
  { days: 3, label: '3 Days', name: 'Spark', emoji: '\u2728', gradient: ['#FFB700', '#FFE66D'] },
  { days: 7, label: '7 Days', name: 'Flame', emoji: '\uD83D\uDD25', gradient: ['#FF9F43', '#FFD93D'] },
  { days: 14, label: '14 Days', name: 'Devoted', emoji: '\uD83D\uDC95', gradient: ['#FF6B6B', '#FD79A8'] },
  { days: 30, label: '30 Days', name: 'Inseparable', emoji: '\uD83D\uDC8E', gradient: ['#6C5CE7', '#A29BFE'] },
  { days: 60, label: '60 Days', name: 'Legendary', emoji: '\uD83D\uDC51', gradient: ['#F39C12', '#E74C3C'] },
  { days: 100, label: '100 Days', name: 'Eternal', emoji: '\uD83C\uDF1F', gradient: ['#E74C3C', '#8E44AD'] },
  { days: 200, label: '200 Days', name: 'Cosmic', emoji: '\uD83C\uDF0C', gradient: ['#2C3E50', '#4CA1AF'] },
  { days: 365, label: '365 Days', name: 'Infinity', emoji: '\u267E\uFE0F', gradient: COLORS.gradient.aurora },
];

const CoupleStatsScreen = ({ navigation }) => {
  const { darkMode, colors } = useTheme();
  const coupleData = useSelector(selectCoupleData);
  const partnerProfile = useSelector(selectPartnerProfile);
  const userProfile = useSelector(selectUserProfile);

  const totalDrawings = coupleData?.totalDrawings || 0;
  const totalWallpapers = coupleData?.totalWallpapers || 0;
  const currentStreak = coupleData?.streak || 0;
  const longestStreak = coupleData?.longestStreak || 0;
  const totalDrawingTime = coupleData?.totalDrawingTime || 0;

  // Mock data for activity by day and favorite colors (these would come from the API)
  const activityByDay = useMemo(
    () => coupleData?.activityByDay || [4, 7, 3, 8, 12, 15, 10],
    [coupleData?.activityByDay],
  );

  const favoriteColors = useMemo(
    () =>
      coupleData?.favoriteColors || [
        { color: '#FF6B6B', count: 42 },
        { color: '#4ECDC4', count: 38 },
        { color: '#FFE66D', count: 31 },
        { color: '#6C5CE7', count: 28 },
        { color: '#FD79A8', count: 22 },
        { color: '#FF9F43', count: 18 },
      ],
    [coupleData?.favoriteColors],
  );

  const formatTime = useCallback((minutes) => {
    if (minutes < 60) return { value: minutes, suffix: 'min' };
    const hours = Math.floor(minutes / 60);
    return { value: hours, suffix: 'hrs' };
  }, []);

  const timeFormatted = formatTime(totalDrawingTime);

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.bg} />

      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.bg, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.card }]}
          onPress={handleGoBack}
          activeOpacity={0.7}>
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Our Stats</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* Couple names header */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.coupleHeader}>
          <Text style={[styles.coupleHeaderText, { color: colors.text }]}>
            {userProfile?.displayName || 'You'} & {partnerProfile?.displayName || 'Partner'}
          </Text>
          <Text style={[styles.coupleHeaderSubtext, { color: colors.textSecondary }]}>Your drawing journey together</Text>
        </Animated.View>

        {/* Primary Stats Row */}
        <View style={styles.statsRow}>
          <LargeStatCard
            icon="brush"
            label="Total Drawings"
            value={totalDrawings}
            gradient={COLORS.gradient.love}
            delay={200}
            colors={colors}
          />
          <LargeStatCard
            icon="phone-portrait"
            label="Wallpapers Created"
            value={totalWallpapers}
            color={COLORS.secondary}
            delay={300}
            colors={colors}
          />
        </View>

        {/* Streaks Row */}
        <View style={styles.statsRow}>
          <LargeStatCard
            icon="flame"
            label="Current Streak"
            value={currentStreak}
            gradient={COLORS.gradient.sunset}
            delay={400}
            colors={colors}
          />
          <LargeStatCard
            icon="trophy"
            label="Longest Streak"
            value={longestStreak}
            color={COLORS.accent}
            delay={500}
            colors={colors}
          />
        </View>

        {/* Drawing Time (wide card) */}
        <LargeStatCard
          icon="time"
          label="Total Drawing Time Together"
          value={timeFormatted.value}
          suffix={` ${timeFormatted.suffix}`}
          gradient={COLORS.gradient.ocean}
          delay={600}
          wide
          colors={colors}
        />

        {/* Day of Week Bar Chart */}
        <DayOfWeekChart data={activityByDay} delay={700} colors={colors} />

        {/* Favorite Colors */}
        <FavoriteColors colors={favoriteColors} delay={900} themeColors={colors} />

        {/* Milestone Badges */}
        <Animated.View entering={FadeInDown.delay(1100).duration(500)} style={styles.milestonesSection}>
          <View style={styles.milestoneHeader}>
            <View style={[styles.chartIconCircle, { backgroundColor: COLORS.accent + '15' }]}>
              <Icon name="medal" size={20} color={COLORS.accent} />
            </View>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Milestones</Text>
          </View>
          <Text style={[styles.milestoneSubtitle, { color: colors.textSecondary }]}>
            Keep your streak going to unlock badges
          </Text>
          <View style={styles.milestonesGrid}>
            {MILESTONES.map((milestone, index) => (
              <MilestoneBadge
                key={milestone.days}
                milestone={milestone}
                achieved={longestStreak >= milestone.days}
                delay={1200 + index * 80}
                colors={colors}
              />
            ))}
          </View>
        </Animated.View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
  },

  // Header Bar
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 56 : StatusBar.currentHeight + 12,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.xl,
    backgroundColor: COLORS.background.light,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.grey200,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  headerTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
  },
  headerSpacer: {
    width: 40,
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.huge,
  },

  // Couple Header
  coupleHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  coupleHeaderText: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xxl,
    color: COLORS.text.light,
    textAlign: 'center',
  },
  coupleHeaderSubtext: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
    marginTop: SPACING.xs,
  },

  // Stats Row
  statsRow: {
    flexDirection: 'row',
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
  },

  // Large Stat Card
  largeStatCard: {
    width: CARD_WIDTH,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  largeStatCardWide: {
    width: '100%',
    marginBottom: CARD_GAP,
  },
  largeStatGradient: {
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
  },
  largeStatInner: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
    borderRadius: RADIUS.xl,
  },
  largeStatIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  bigStatNumber: {
    fontFamily: FONTS.heading.bold,
    fontSize: 36,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  largeStatLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
  },

  // Bar Chart Card
  chartCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: CARD_GAP,
    ...SHADOWS.md,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  chartIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
  },
  barChartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
    paddingTop: SPACING.lg,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
    alignItems: 'center',
  },
  bar: {
    width: '60%',
    minWidth: 20,
    maxWidth: 36,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
  },
  barFill: {
    flex: 1,
    borderRadius: RADIUS.sm,
  },
  barDayLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.textSecondary.light,
    marginTop: SPACING.sm,
  },
  mostActiveIndicator: {
    position: 'absolute',
    top: -4,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  mostActiveText: {
    fontFamily: FONTS.body.bold,
    fontSize: 9,
    color: COLORS.white,
  },

  // Favorite Colors Card
  colorsCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: CARD_GAP,
    ...SHADOWS.md,
  },
  colorsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: SPACING.base,
  },
  colorItem: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  colorCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  colorCircleInner: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.white + '40',
  },
  colorUsageText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.xs,
    color: COLORS.textSecondary.light,
  },

  // Milestones
  milestonesSection: {
    marginTop: SPACING.sm,
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.xs,
  },
  milestoneSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginBottom: SPACING.lg,
    marginLeft: SPACING.xs,
  },
  milestonesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  milestoneBadge: {
    width: (SCREEN.width - SPACING.xl * 2 - SPACING.md * 3) / 4,
    aspectRatio: 0.85,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  milestoneBadgeInactive: {
    opacity: 0.6,
  },
  milestoneGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
  },
  milestoneInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
    backgroundColor: COLORS.grey100,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },
  milestoneEmoji: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  milestoneDaysAchieved: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xs,
    color: COLORS.white,
    textAlign: 'center',
  },
  milestoneNameAchieved: {
    fontFamily: FONTS.body.medium,
    fontSize: 9,
    color: COLORS.white + 'CC',
    textAlign: 'center',
    marginTop: 2,
  },
  milestoneDays: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.xs,
    color: COLORS.grey500,
    textAlign: 'center',
  },
  milestoneName: {
    fontFamily: FONTS.body.regular,
    fontSize: 9,
    color: COLORS.grey400,
    textAlign: 'center',
    marginTop: 2,
  },

  bottomSpacer: {
    height: 100,
  },
});

export default CoupleStatsScreen;
