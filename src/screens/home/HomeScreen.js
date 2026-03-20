import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
  StatusBar,
  Platform,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeInRight,
  ZoomIn,
  SlideInRight,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectUser,
  selectUserProfile,
  selectIsPaired,
} from '../../store/slices/authSlice';
import {
  selectCoupleData,
  selectPartnerProfile,
  selectPartnerOnline,
  fetchCoupleData,
  fetchPartnerProfile,
} from '../../store/slices/coupleSlice';
import {
  selectRecentDrawings,
  fetchDrawings,
  setDrawingMode,
} from '../../store/slices/drawingSlice';
import useDailyPrompt from '../../hooks/useDailyPrompt';
import usePartnerPresence from '../../hooks/usePartnerPresence';
import useStreak from '../../hooks/useStreak';
import DailyPromptCard from '../../components/common/DailyPromptCard';
import StreakBadge from '../../components/common/StreakBadge';
import Avatar from '../../components/common/Avatar';
import PartnerStatus from '../../components/common/PartnerStatus';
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

const QUICK_ACTIONS = [
  {
    id: 'draw_together',
    emoji: '🎨',
    title: 'Draw Together',
    description: 'Real-time canvas',
    gradient: ['#FF6B6B', '#FF8E53'],
    mode: 'collaborative',
    screen: 'CollaborativeCanvas',
  },
  {
    id: 'blind_draw',
    emoji: '🙈',
    title: 'Blind Draw',
    description: 'Surprise reveal',
    gradient: ['#6C5CE7', '#A29BFE'],
    mode: 'blind',
    screen: 'BlindDrawCanvas',
  },
  {
    id: 'make_wallpaper',
    emoji: '🖼️',
    title: 'Make Wallpaper',
    description: 'Create together',
    gradient: ['#4ECDC4', '#44B09E'],
    mode: 'wallpaper',
    screen: 'CreateWallpaper',
  },
  {
    id: 'draw_on_wallpaper',
    emoji: '✏️',
    title: 'Draw on Photo',
    description: 'Doodle on pics',
    gradient: ['#FD79A8', '#FDCB6E'],
    mode: 'overlay',
    screen: 'WallpaperOverlay',
  },
];

/**
 * CoupleHeader - Displays both partner avatars, couple nickname, and streak badge.
 */
const CoupleHeader = ({
  userProfile,
  partnerProfile,
  isPartnerOnline,
  coupleData,
  streak,
  darkMode,
  colors,
}) => {
  const coupleNickname =
    coupleData?.coupleNickname ||
    `${userProfile?.displayName || 'You'} & ${partnerProfile?.displayName || 'Partner'}`;

  return (
    <Animated.View
      entering={FadeInDown.delay(200).duration(600)}
      style={styles.coupleHeader}>
      <LinearGradient
        colors={darkMode ? ['#2D1B3D', '#1B2D3D', '#1A1A2E'] : ['#FFF5F5', '#FFF0FF', '#F5F0FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.coupleHeaderGradient}>
        <View style={styles.avatarRow}>
          <View style={styles.avatarWithName}>
            <Avatar
              uri={userProfile?.avatar}
              name={userProfile?.displayName || 'Me'}
              size={56}
              showOnline
              isOnline={true}
            />
            <Text style={[styles.avatarName, { color: colors.text }]} numberOfLines={1}>
              {userProfile?.displayName?.split(' ')[0] || 'You'}
            </Text>
          </View>

          <View style={styles.heartContainer}>
            <Text style={styles.heartEmoji}>💕</Text>
            <StreakBadge streak={streak} size="medium" />
          </View>

          <View style={styles.avatarWithName}>
            <Avatar
              uri={partnerProfile?.avatar}
              name={partnerProfile?.displayName || 'Partner'}
              size={56}
              showOnline
              isOnline={isPartnerOnline}
            />
            <Text style={[styles.avatarName, { color: colors.text }]} numberOfLines={1}>
              {partnerProfile?.displayName?.split(' ')[0] || 'Partner'}
            </Text>
          </View>
        </View>

        <Text style={[styles.coupleNickname, { color: colors.textSecondary }]} numberOfLines={1}>
          {coupleNickname}
        </Text>
      </LinearGradient>
    </Animated.View>
  );
};

/**
 * QuickActionCard - A single quick action button in the 2x2 grid.
 */
const QuickActionCard = ({ action, index, onPress }) => (
  <Animated.View
    entering={ZoomIn.delay(400 + index * 100).duration(400)}
    style={styles.quickActionWrapper}>
    <TouchableOpacity
      style={styles.quickActionTouchable}
      onPress={() => onPress(action)}
      activeOpacity={0.85}>
      <LinearGradient
        colors={action.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.quickActionGradient}>
        <Text style={styles.quickActionEmoji}>{action.emoji}</Text>
        <Text style={styles.quickActionTitle}>{action.title}</Text>
        <Text style={styles.quickActionDescription}>
          {action.description}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  </Animated.View>
);

/**
 * RecentDrawingItem - A single drawing thumbnail in the horizontal carousel.
 */
const RecentDrawingItem = ({ item, index, onPress }) => (
  <Animated.View entering={SlideInRight.delay(index * 100).duration(400)}>
    <TouchableOpacity
      style={styles.recentDrawingCard}
      onPress={() => onPress(item)}
      activeOpacity={0.85}>
      {item.imageUrl ? (
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.recentDrawingImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.recentDrawingPlaceholder}>
          <Icon name="image-outline" size={32} color={COLORS.grey300} />
        </View>
      )}
      <View style={styles.recentDrawingOverlay}>
        <Text style={styles.recentDrawingType} numberOfLines={1}>
          {item.type === 'collaborative'
            ? '🎨 Together'
            : item.type === 'blind'
            ? '🙈 Blind'
            : item.type === 'wallpaper'
            ? '🖼️ Wallpaper'
            : '✏️ Doodle'}
        </Text>
      </View>
    </TouchableOpacity>
  </Animated.View>
);

/**
 * UnpairedPrompt - Shown when the user has not paired with a partner yet.
 */
const UnpairedPrompt = ({ onPairPress }) => (
  <Animated.View
    entering={FadeInDown.delay(200).duration(600)}
    style={styles.unpairedCard}>
    <LinearGradient
      colors={COLORS.gradient.love}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.unpairedGradient}>
      <Text style={styles.unpairedEmoji}>💑</Text>
      <Text style={styles.unpairedTitle}>Find Your Drawing Partner</Text>
      <Text style={styles.unpairedSubtitle}>
        Pair with your partner to unlock all features and start drawing
        together
      </Text>
      <TouchableOpacity
        style={styles.unpairedButton}
        onPress={onPairPress}
        activeOpacity={0.85}>
        <Text style={styles.unpairedButtonText}>Pair Now</Text>
        <Icon name="arrow-forward" size={18} color={COLORS.primary} />
      </TouchableOpacity>
    </LinearGradient>
  </Animated.View>
);

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { darkMode, colors } = useTheme();
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const isPaired = useSelector(selectIsPaired);
  const coupleData = useSelector(selectCoupleData);
  const partnerProfile = useSelector(selectPartnerProfile);
  const isPartnerOnline = useSelector(selectPartnerOnline);
  const recentDrawings = useSelector(selectRecentDrawings);

  const { prompt, category, difficulty, hoursRemaining, refetch: refetchPrompt } =
    useDailyPrompt();
  const { isPartnerOnline: partnerOnline, partnerLastSeen } =
    usePartnerPresence('Home');
  const { streak, hasPlayedToday, milestone, refreshStreak } = useStreak();

  const [refreshing, setRefreshing] = useState(false);

  // Fetch couple & partner data on mount
  useEffect(() => {
    if (userProfile?.coupleId) {
      dispatch(fetchCoupleData({ coupleId: userProfile.coupleId }));
    }
    if (userProfile?.partnerId) {
      dispatch(fetchPartnerProfile({ partnerId: userProfile.partnerId }));
    }
  }, [dispatch, userProfile?.coupleId, userProfile?.partnerId]);

  // Fetch recent drawings when couple data is available
  useEffect(() => {
    const coupleId = coupleData?.id || userProfile?.coupleId;
    if (coupleId) {
      dispatch(fetchDrawings({ coupleId, limit: 10 }));
    }
  }, [dispatch, coupleData?.id, userProfile?.coupleId]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const coupleId = coupleData?.id || userProfile?.coupleId;
      const promises = [refetchPrompt(), refreshStreak()];

      if (coupleId) {
        promises.push(
          dispatch(fetchCoupleData({ coupleId })),
          dispatch(fetchDrawings({ coupleId, limit: 10 })),
        );
      }
      if (userProfile?.partnerId) {
        promises.push(
          dispatch(fetchPartnerProfile({ partnerId: userProfile.partnerId })),
        );
      }
      await Promise.all(promises);
    } catch (err) {
      console.warn('[HomeScreen] Refresh failed:', err.message);
    } finally {
      setRefreshing(false);
    }
  }, [
    dispatch,
    coupleData?.id,
    userProfile?.coupleId,
    userProfile?.partnerId,
    refetchPrompt,
    refreshStreak,
  ]);

  const handleQuickAction = useCallback(
    (action) => {
      if (!isPaired && action.mode !== 'wallpaper') {
        navigation.navigate('PairPartner');
        return;
      }
      dispatch(setDrawingMode(action.mode));
      navigation.navigate(action.screen, { mode: action.mode });
    },
    [dispatch, navigation, isPaired],
  );

  const handleDrawFromPrompt = useCallback(() => {
    if (!isPaired) {
      navigation.navigate('PairPartner');
      return;
    }
    dispatch(setDrawingMode('collaborative'));
    navigation.navigate('CollaborativeCanvas', {
      mode: 'collaborative',
      prompt: prompt,
    });
  }, [dispatch, navigation, isPaired, prompt]);

  const handleDrawingPress = useCallback(
    (drawing) => {
      navigation.navigate('DrawingDetail', { drawingId: drawing.id });
    },
    [navigation],
  );

  const handlePairPress = useCallback(() => {
    navigation.navigate('PairPartner');
  }, [navigation]);

  const promptData = prompt
    ? { promptText: prompt, category, difficulty }
    : null;

  const renderRecentDrawing = useCallback(
    ({ item, index }) => (
      <RecentDrawingItem
        item={item}
        index={index}
        onPress={handleDrawingPress}
      />
    ),
    [handleDrawingPress],
  );

  const recentDrawingsKeyExtractor = useCallback((item) => item.id, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.bg}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary, COLORS.secondary]}
          />
        }>

        {/* Greeting */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(500)}
          style={styles.greetingSection}>
          <View style={styles.greetingTextContainer}>
            <Text style={styles.greetingEmoji}>
              {new Date().getHours() < 12
                ? '🌅'
                : new Date().getHours() < 17
                ? '☀️'
                : '🌙'}
            </Text>
            <Text style={[styles.greetingText, { color: colors.textSecondary }]}>
              {new Date().getHours() < 12
                ? 'Good Morning'
                : new Date().getHours() < 17
                ? 'Good Afternoon'
                : 'Good Evening'}
              ,{' '}
              <Text style={[styles.greetingName, { color: colors.text }]}>
                {userProfile?.displayName?.split(' ')[0] || 'Artist'}
              </Text>
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Notifications')}
            style={[styles.notificationButton, { backgroundColor: colors.card }]}>
            <Icon
              name="notifications-outline"
              size={24}
              color={colors.text}
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Couple Header or Unpaired Prompt */}
        {isPaired ? (
          <CoupleHeader
            userProfile={userProfile}
            partnerProfile={partnerProfile}
            isPartnerOnline={partnerOnline || isPartnerOnline}
            coupleData={coupleData}
            streak={streak}
            darkMode={darkMode}
            colors={colors}
          />
        ) : (
          <UnpairedPrompt onPairPress={handlePairPress} />
        )}

        {/* Streak Milestone */}
        {milestone && (
          <Animated.View
            entering={ZoomIn.delay(350).duration(500)}
            style={styles.milestoneCard}>
            <LinearGradient
              colors={COLORS.gradient.sunset}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.milestoneGradient}>
              <Text style={styles.milestoneEmoji}>🏆</Text>
              <View style={styles.milestoneTextContainer}>
                <Text style={styles.milestoneTitle}>{milestone} Day Streak!</Text>
                <Text style={styles.milestoneSubtitle}>
                  Keep drawing together every day
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Daily Prompt Card */}
        <Animated.View
          entering={FadeInDown.delay(300).duration(600)}
          style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Today's Challenge</Text>
            {hasPlayedToday && (
              <View style={styles.completedBadge}>
                <Icon
                  name="checkmark-circle"
                  size={14}
                  color={COLORS.success}
                />
                <Text style={styles.completedText}>Completed</Text>
              </View>
            )}
          </View>
          <View style={styles.sectionContent}>
            <DailyPromptCard
              prompt={promptData}
              hoursRemaining={hoursRemaining}
              onDrawPress={handleDrawFromPrompt}
            />
          </View>
        </Animated.View>

        {/* Quick Actions Grid */}
        <Animated.View
          entering={FadeInDown.delay(400).duration(600)}
          style={styles.section}>
          <Text style={[styles.sectionTitle, styles.sectionTitleStandalone, { color: colors.text }]}>
            Quick Actions
          </Text>
          <View style={styles.quickActionsGrid}>
            {QUICK_ACTIONS.map((action, index) => (
              <QuickActionCard
                key={action.id}
                action={action}
                index={index}
                onPress={handleQuickAction}
              />
            ))}
          </View>
        </Animated.View>

        {/* Recent Drawings Carousel */}
        {recentDrawings.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(500).duration(600)}
            style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Drawings</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Gallery')}
                style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>See All</Text>
                <Icon
                  name="arrow-forward"
                  size={14}
                  color={COLORS.primary}
                />
              </TouchableOpacity>
            </View>
            <FlatList
              data={recentDrawings}
              renderItem={renderRecentDrawing}
              keyExtractor={recentDrawingsKeyExtractor}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentDrawingsListContent}
              ItemSeparatorComponent={() => (
                <View style={{ width: SPACING.md }} />
              )}
            />
          </Animated.View>
        )}

        {/* Empty state for drawings */}
        {isPaired && recentDrawings.length === 0 && (
          <Animated.View
            entering={FadeInDown.delay(500).duration(600)}
            style={[styles.emptyDrawingsCard, { backgroundColor: colors.card }]}>
            <Text style={styles.emptyDrawingsEmoji}>🎨</Text>
            <Text style={[styles.emptyDrawingsTitle, { color: colors.text }]}>No drawings yet</Text>
            <Text style={[styles.emptyDrawingsSubtitle, { color: colors.textSecondary }]}>
              Start your first drawing with your partner!
            </Text>
          </Animated.View>
        )}

        {/* Bottom spacer for tab bar */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Partner Status Bar */}
      {isPaired && partnerProfile && (
        <Animated.View
          entering={FadeInUp.delay(700).duration(500)}
          style={[styles.partnerStatusBar, { borderTopColor: colors.border }]}>
          <LinearGradient
            colors={darkMode ? [COLORS.card.dark, COLORS.surface.dark] : [COLORS.white, COLORS.grey50]}
            style={styles.partnerStatusGradient}>
            <PartnerStatus
              partner={partnerProfile}
              isOnline={partnerOnline || isPartnerOnline}
              lastSeen={partnerLastSeen}
              size="small"
            />
            <TouchableOpacity
              style={styles.nudgeButton}
              onPress={() => {
                // Send nudge notification to partner
              }}
              activeOpacity={0.7}>
              <Icon name="hand-left-outline" size={16} color={COLORS.primary} />
              <Text style={styles.nudgeText}>Nudge</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      )}
    </View>
  );
};

const CARD_WIDTH = (SCREEN.width - SPACING.xl * 2 - SPACING.md) / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 16,
    paddingBottom: 100,
  },

  // Greeting
  greetingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.base,
  },
  greetingTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  greetingEmoji: {
    fontSize: 24,
  },
  greetingText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.textSecondary.light,
  },
  greetingName: {
    fontFamily: FONTS.heading.semiBold,
    color: COLORS.text.light,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },

  // Couple Header
  coupleHeader: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.base,
  },
  coupleHeaderGradient: {
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  avatarWithName: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  avatarName: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.text.light,
    maxWidth: 80,
    textAlign: 'center',
  },
  heartContainer: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  heartEmoji: {
    fontSize: 24,
  },
  coupleNickname: {
    fontFamily: FONTS.fun.bold,
    fontSize: SIZES.base,
    color: COLORS.textSecondary.light,
    marginTop: SPACING.sm,
  },

  // Unpaired
  unpairedCard: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.base,
  },
  unpairedGradient: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOWS.colored(COLORS.primary),
  },
  unpairedEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  unpairedTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xl,
    color: COLORS.white,
    marginBottom: SPACING.sm,
  },
  unpairedSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.white + 'CC',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  unpairedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  unpairedButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.primary,
  },

  // Milestone
  milestoneCard: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.base,
  },
  milestoneGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  milestoneEmoji: {
    fontSize: 28,
  },
  milestoneTextContainer: {
    flex: 1,
  },
  milestoneTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },
  milestoneSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.white + 'CC',
    marginTop: 2,
  },

  // Sections
  section: {
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
  },
  sectionTitleStandalone: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
  },
  sectionContent: {
    paddingHorizontal: SPACING.xl,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.success + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  completedText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.success,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.md,
  },
  quickActionWrapper: {
    width: CARD_WIDTH,
  },
  quickActionTouchable: {
    borderRadius: RADIUS.lg,
    ...SHADOWS.md,
  },
  quickActionGradient: {
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    minHeight: 120,
    justifyContent: 'center',
  },
  quickActionEmoji: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  quickActionTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.md,
    color: COLORS.white,
    marginBottom: 2,
  },
  quickActionDescription: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.white + 'BB',
  },

  // Recent Drawings
  recentDrawingsListContent: {
    paddingHorizontal: SPACING.xl,
  },
  recentDrawingCard: {
    width: 140,
    height: 140,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.grey100,
    ...SHADOWS.sm,
  },
  recentDrawingImage: {
    width: '100%',
    height: '100%',
  },
  recentDrawingPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.grey100,
  },
  recentDrawingOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.overlay,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
  },
  recentDrawingType: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.white,
  },

  // Empty drawings
  emptyDrawingsCard: {
    marginHorizontal: SPACING.xl,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.xxl,
    alignItems: 'center',
    ...SHADOWS.sm,
    marginBottom: SPACING.lg,
  },
  emptyDrawingsEmoji: {
    fontSize: 40,
    marginBottom: SPACING.md,
  },
  emptyDrawingsTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  emptyDrawingsSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
  },

  // Bottom spacer
  bottomSpacer: {
    height: 20,
  },

  // Partner Status Bar
  partnerStatusBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopColor: COLORS.grey200,
  },
  partnerStatusGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    paddingBottom: Platform.OS === 'ios' ? SPACING.xxl : SPACING.md,
  },
  nudgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primary + '15',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
  },
  nudgeText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },
});

export default HomeScreen;
