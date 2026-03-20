import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
  Alert,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectUser,
  selectUserProfile,
  selectIsPaired,
} from '../../store/slices/authSlice';
import {
  selectCoupleData,
  selectPartnerProfile,
  selectPartnerOnline,
} from '../../store/slices/coupleSlice';
import Avatar from '../../components/common/Avatar';
import StreakBadge from '../../components/common/StreakBadge';
import useTheme from '../../hooks/useTheme';
import {
  COLORS,
  FONTS,
  SIZES,
  SPACING,
  RADIUS,
  SHADOWS,
  SCREEN,
} from '../../theme';

const HEADER_HEIGHT = 280;

/**
 * Animated number counter that smoothly increments from 0 to the target value.
 */
const AnimatedCounter = ({ target, duration = 1500, suffix = '', textColor }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const animatedValue = useSharedValue(0);

  useEffect(() => {
    animatedValue.value = withTiming(target, {
      duration,
      easing: Easing.out(Easing.cubic),
    });

    // Simulate counter animation with JS interval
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
  }, [target, duration, animatedValue]);

  return (
    <Text style={[styles.statNumber, textColor && { color: textColor }]}>
      {displayValue.toLocaleString()}
      {suffix}
    </Text>
  );
};

/**
 * Individual stat card used in the stats dashboard grid.
 */
const StatCard = ({ icon, iconColor, label, value, suffix, delay, gradient, colors }) => {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(500).springify()}
      style={styles.statCard}>
      {gradient ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statCardGradient}>
          <View style={styles.statIconCircle}>
            <Icon name={icon} size={20} color={COLORS.white} />
          </View>
          <AnimatedCounter target={value} suffix={suffix} />
          <Text style={[styles.statLabel, { color: COLORS.white + 'CC' }]}>
            {label}
          </Text>
        </LinearGradient>
      ) : (
        <View style={[styles.statCardInner, colors && { backgroundColor: colors.card }]}>
          <View style={[styles.statIconCircle, { backgroundColor: iconColor + '20' }]}>
            <Icon name={icon} size={20} color={iconColor} />
          </View>
          <AnimatedCounter target={value} suffix={suffix} textColor={colors?.text} />
          <Text style={[styles.statLabel, colors && { color: colors.textSecondary }]}>{label}</Text>
        </View>
      )}
    </Animated.View>
  );
};

/**
 * Quick action button used below the stats dashboard.
 */
const QuickActionButton = ({ icon, label, onPress, color, delay, colors }) => {
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(400)}>
      <TouchableOpacity
        style={styles.quickAction}
        onPress={onPress}
        activeOpacity={0.7}>
        <View style={[styles.quickActionIcon, { backgroundColor: color + '15' }]}>
          <Icon name={icon} size={22} color={color} />
        </View>
        <Text style={[styles.quickActionLabel, colors && { color: colors.text }]}>{label}</Text>
        <Icon name="chevron-forward" size={16} color={COLORS.grey400} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { darkMode, colors } = useTheme();
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const isPaired = useSelector(selectIsPaired);
  const coupleData = useSelector(selectCoupleData);
  const partnerProfile = useSelector(selectPartnerProfile);
  const partnerOnline = useSelector(selectPartnerOnline);

  const displayName = userProfile?.displayName || 'Your Name';
  const partnerName = partnerProfile?.displayName || 'Partner';
  const coupleNickname = coupleData?.coupleNickname || '';
  const totalDrawings = coupleData?.totalDrawings || 0;
  const totalWallpapers = coupleData?.totalWallpapers || 0;
  const currentStreak = coupleData?.streak || 0;
  const longestStreak = coupleData?.longestStreak || 0;
  const drawingTimeMinutes = coupleData?.totalDrawingTime || 0;
  const anniversaryDate = coupleData?.createdAt;

  const formatDrawingTime = useCallback((minutes) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours < 24) return `${hours}h ${mins}m`;
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }, []);

  const formatAnniversary = useCallback((timestamp) => {
    if (!timestamp) return 'Not set';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Not set';
    }
  }, []);

  const handleEditProfile = useCallback(() => {
    navigation.navigate('EditProfile');
  }, [navigation]);

  const handlePairCode = useCallback(() => {
    navigation.navigate('PairPartner');
  }, [navigation]);

  const handleSettings = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  const handleCoupleStats = useCallback(() => {
    navigation.navigate('CoupleStats');
  }, [navigation]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}>

        {/* Gradient Header with Couple Info */}
        <LinearGradient
          colors={COLORS.gradient.love}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}>
          <View style={styles.headerOverlay}>
            {/* Decorative circles */}
            <View style={[styles.decorCircle, styles.decorCircle1]} />
            <View style={[styles.decorCircle, styles.decorCircle2]} />
            <View style={[styles.decorCircle, styles.decorCircle3]} />
          </View>

          {/* Settings gear in top-right */}
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.headerTopBar}>
            <View style={styles.headerTopSpacer} />
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={handleSettings}
              activeOpacity={0.7}>
              <Icon name="settings-outline" size={22} color={COLORS.white} />
            </TouchableOpacity>
          </Animated.View>

          {/* Couple Avatars */}
          <Animated.View entering={ZoomIn.delay(200).duration(600)} style={styles.coupleAvatars}>
            <View style={styles.avatarWrapper}>
              <Avatar
                uri={userProfile?.avatar}
                name={displayName}
                size={80}
                editable
                onPress={handleEditProfile}
              />
              <Text style={styles.avatarName} numberOfLines={1}>
                {displayName}
              </Text>
            </View>

            {isPaired && (
              <>
                <View style={styles.heartConnector}>
                  <View style={styles.heartLine} />
                  <View style={styles.heartBadge}>
                    <Text style={styles.heartEmoji}>{"<3"}</Text>
                  </View>
                  <View style={styles.heartLine} />
                </View>
                <View style={styles.avatarWrapper}>
                  <Avatar
                    uri={partnerProfile?.avatar}
                    name={partnerName}
                    size={80}
                    showOnline
                    isOnline={partnerOnline}
                  />
                  <Text style={styles.avatarName} numberOfLines={1}>
                    {partnerName}
                  </Text>
                </View>
              </>
            )}
          </Animated.View>

          {/* Couple nickname + anniversary */}
          {isPaired && (
            <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.coupleInfo}>
              {coupleNickname ? (
                <TouchableOpacity onPress={handleEditProfile} activeOpacity={0.7}>
                  <Text style={styles.coupleNickname}>
                    {coupleNickname}
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.addNicknameBtn}
                  onPress={handleEditProfile}
                  activeOpacity={0.7}>
                  <Icon name="add-circle-outline" size={16} color={COLORS.white + 'BB'} />
                  <Text style={styles.addNicknameText}>Add couple nickname</Text>
                </TouchableOpacity>
              )}
              {anniversaryDate && (
                <View style={styles.anniversaryRow}>
                  <Icon name="calendar-outline" size={14} color={COLORS.white + 'AA'} />
                  <Text style={styles.anniversaryText}>
                    Together since {formatAnniversary(anniversaryDate)}
                  </Text>
                </View>
              )}
            </Animated.View>
          )}

          {/* Streak Badge -- prominently placed */}
          <Animated.View entering={ZoomIn.delay(500).duration(500)} style={styles.streakContainer}>
            <StreakBadge streak={currentStreak} size="large" animate />
          </Animated.View>
        </LinearGradient>

        {/* Stats Dashboard */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={handleCoupleStats}
            activeOpacity={0.7}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Stats</Text>
            <View style={styles.seeAllRow}>
              <Text style={styles.seeAllText}>See All</Text>
              <Icon name="chevron-forward" size={16} color={COLORS.primary} />
            </View>
          </TouchableOpacity>

          <View style={styles.statsGrid}>
            <StatCard
              icon="brush"
              iconColor={COLORS.primary}
              label="Total Drawings"
              value={totalDrawings}
              delay={300}
              gradient={COLORS.gradient.love}
              colors={colors}
            />
            <StatCard
              icon="flame"
              iconColor={COLORS.orange}
              label="Current Streak"
              value={currentStreak}
              delay={400}
              colors={colors}
            />
            <StatCard
              icon="trophy"
              iconColor={COLORS.accent}
              label="Longest Streak"
              value={longestStreak}
              delay={500}
              colors={colors}
            />
            <StatCard
              icon="time"
              iconColor={COLORS.secondary}
              label="Drawing Time"
              value={drawingTimeMinutes}
              suffix="m"
              delay={600}
              colors={colors}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
          <View style={[styles.quickActionsCard, { backgroundColor: colors.card }]}>
            <QuickActionButton
              icon="person-outline"
              label="Edit Profile"
              color={COLORS.purple}
              onPress={handleEditProfile}
              delay={500}
              colors={colors}
            />
            <View style={[styles.quickActionDivider, { backgroundColor: colors.border }]} />
            <QuickActionButton
              icon="qr-code-outline"
              label="Pair Code"
              color={COLORS.secondary}
              onPress={handlePairCode}
              delay={600}
              colors={colors}
            />
            <View style={[styles.quickActionDivider, { backgroundColor: colors.border }]} />
            <QuickActionButton
              icon="stats-chart-outline"
              label="Couple Stats"
              color={COLORS.pink}
              onPress={handleCoupleStats}
              delay={700}
              colors={colors}
            />
            <View style={[styles.quickActionDivider, { backgroundColor: colors.border }]} />
            <QuickActionButton
              icon="settings-outline"
              label="Settings"
              color={COLORS.grey600}
              onPress={handleSettings}
              delay={800}
              colors={colors}
            />
          </View>
        </View>

        {/* Not Paired Banner */}
        {!isPaired && (
          <Animated.View entering={FadeInDown.delay(600).duration(500)}>
            <TouchableOpacity
              style={styles.pairBanner}
              onPress={handlePairCode}
              activeOpacity={0.8}>
              <LinearGradient
                colors={COLORS.gradient.secondary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.pairBannerGradient}>
                <View style={styles.pairBannerContent}>
                  <View style={styles.pairBannerIcon}>
                    <Icon name="people" size={28} color={COLORS.white} />
                  </View>
                  <View style={styles.pairBannerText}>
                    <Text style={styles.pairBannerTitle}>Connect with Your Partner</Text>
                    <Text style={styles.pairBannerSubtitle}>
                      Share your pair code and start drawing together
                    </Text>
                  </View>
                  <Icon name="chevron-forward" size={24} color={COLORS.white + 'AA'} />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.huge,
  },

  // Header
  header: {
    paddingTop: Platform.OS === 'ios' ? 56 : StatusBar.currentHeight + 12,
    paddingBottom: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
    minHeight: HEADER_HEIGHT,
    overflow: 'hidden',
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: COLORS.white + '10',
  },
  decorCircle1: {
    width: 200,
    height: 200,
    top: -60,
    right: -40,
  },
  decorCircle2: {
    width: 120,
    height: 120,
    bottom: -20,
    left: -30,
  },
  decorCircle3: {
    width: 80,
    height: 80,
    top: 40,
    left: SCREEN.width * 0.4,
  },
  headerTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  headerTopSpacer: {
    width: 36,
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white + '25',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Couple Avatars
  coupleAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.base,
  },
  avatarWrapper: {
    alignItems: 'center',
    maxWidth: 100,
  },
  avatarName: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.white,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  heartConnector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.base,
  },
  heartLine: {
    width: 16,
    height: 2,
    backgroundColor: COLORS.white + '50',
    borderRadius: 1,
  },
  heartBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.white + '25',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.xs,
  },
  heartEmoji: {
    fontSize: 14,
    color: COLORS.white,
    fontFamily: FONTS.body.bold,
  },

  // Couple Info
  coupleInfo: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  coupleNickname: {
    fontFamily: FONTS.fun.bold,
    fontSize: SIZES.lg,
    color: COLORS.white,
    textAlign: 'center',
  },
  addNicknameBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.white + '40',
    borderStyle: 'dashed',
  },
  addNicknameText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.white + 'BB',
  },
  anniversaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  anniversaryText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.white + 'AA',
  },

  // Streak
  streakContainer: {
    alignItems: 'center',
    marginTop: SPACING.sm,
  },

  // Section
  section: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  sectionTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
    marginBottom: SPACING.base,
  },
  seeAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.base,
  },
  seeAllText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  statCard: {
    width: (SCREEN.width - SPACING.xl * 2 - SPACING.md) / 2,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  statCardGradient: {
    padding: SPACING.base,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 130,
  },
  statCardInner: {
    backgroundColor: COLORS.white,
    padding: SPACING.base,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 130,
    borderRadius: RADIUS.lg,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white + '25',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  statNumber: {
    fontFamily: FONTS.heading.bold,
    fontSize: 28,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
  },

  // Quick Actions
  quickActionsCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.base,
    gap: SPACING.md,
  },
  quickActionIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    flex: 1,
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.base,
    color: COLORS.text.light,
  },
  quickActionDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.grey200,
    marginLeft: SPACING.base + 42 + SPACING.md,
  },

  // Pair Banner
  pairBanner: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  pairBannerGradient: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.base,
  },
  pairBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  pairBannerIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.white + '25',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pairBannerText: {
    flex: 1,
  },
  pairBannerTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
    marginBottom: 2,
  },
  pairBannerSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.white + 'CC',
  },

  bottomSpacer: {
    height: 100,
  },
});

export default ProfileScreen;
