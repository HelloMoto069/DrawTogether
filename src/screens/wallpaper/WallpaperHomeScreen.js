import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  StatusBar,
  FlatList,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
  SlideInRight,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import { fetchWallpapers, selectWallpapers, selectActiveWallpaper } from '../../store/slices/wallpaperSlice';
import { selectUser, selectUserProfile } from '../../store/slices/authSlice';
import { selectCoupleData } from '../../store/slices/coupleSlice';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';
import useTheme from '../../hooks/useTheme';

const PHONE_MOCKUP_WIDTH = SCREEN.width * 0.52;
const PHONE_MOCKUP_HEIGHT = PHONE_MOCKUP_WIDTH * 2.0;
const GRID_GAP = SPACING.md;
const CARD_WIDTH = (SCREEN.width - SPACING.xl * 2 - GRID_GAP) / 2;

/**
 * Phone mockup frame that wraps a wallpaper preview image.
 */
const PhoneMockup = ({ imageUrl, width, height, children }) => {
  return (
    <View style={[styles.phoneMockup, { width, height }]}>
      <View style={styles.phoneMockupInner}>
        {/* Status bar area */}
        <View style={styles.phoneStatusBar}>
          <View style={styles.phoneNotch} />
        </View>
        {/* Wallpaper image */}
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.phoneWallpaperImage}
            resizeMode="cover"
          />
        ) : (
          <LinearGradient
            colors={COLORS.gradient.love}
            style={styles.phoneWallpaperImage}
          />
        )}
        {children}
      </View>
      {/* Home indicator */}
      <View style={styles.phoneHomeIndicator} />
    </View>
  );
};

/**
 * Individual wallpaper card in the grid.
 */
const WallpaperCard = React.memo(({ wallpaper, index, onPress, colors }) => {
  const overlayCount = wallpaper.overlayDrawings?.length || 0;
  const createdDate = wallpaper.createdAt
    ? new Date(wallpaper.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
      <TouchableOpacity
        style={[styles.wallpaperCard, { backgroundColor: colors.card }]}
        activeOpacity={0.8}
        onPress={() => onPress(wallpaper)}
      >
        <View style={styles.cardImageContainer}>
          {wallpaper.imageUrl ? (
            <Image
              source={{ uri: wallpaper.imageUrl }}
              style={styles.cardImage}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={COLORS.gradient.love}
              style={styles.cardImage}
            />
          )}
          {wallpaper.isActive && (
            <View style={styles.activeBadge}>
              <Icon name="checkmark-circle" size={12} color={COLORS.white} />
              <Text style={styles.activeBadgeText}>Active</Text>
            </View>
          )}
          {overlayCount > 0 && (
            <View style={styles.overlayBadge}>
              <Icon name="brush-outline" size={10} color={COLORS.white} />
              <Text style={styles.overlayBadgeText}>{overlayCount}</Text>
            </View>
          )}
        </View>
        <View style={styles.cardInfo}>
          <Text style={[styles.cardDate, { color: colors.text }]} numberOfLines={1}>
            {createdDate}
          </Text>
          <View style={styles.cardMeta}>
            <Icon name="layers-outline" size={12} color={colors.textSecondary} />
            <Text style={[styles.cardMetaText, { color: colors.textSecondary }]}>
              {overlayCount} overlay{overlayCount !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

WallpaperCard.displayName = 'WallpaperCard';

/**
 * Empty state component when no wallpapers exist.
 */
const EmptyState = ({ onCreatePress, colors }) => {
  const floatValue = useSharedValue(0);

  useEffect(() => {
    floatValue.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 1200 }),
        withTiming(0, { duration: 1200 }),
      ),
      -1,
    );
  }, [floatValue]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatValue.value }],
  }));

  return (
    <Animated.View
      entering={FadeIn.delay(200).duration(600)}
      style={styles.emptyState}
    >
      <Animated.View style={floatStyle}>
        <View style={styles.emptyIllustration}>
          <LinearGradient
            colors={COLORS.gradient.love}
            style={styles.emptyCircle}
          >
            <Icon name="image-outline" size={48} color={COLORS.white} />
          </LinearGradient>
          <View style={styles.emptyHeartRow}>
            <Text style={styles.emptyHeart}>&#10084;</Text>
            <Text style={[styles.emptyHeart, styles.emptyHeartSmall]}>
              &#10084;
            </Text>
            <Text style={styles.emptyHeart}>&#10084;</Text>
          </View>
        </View>
      </Animated.View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No Wallpapers Yet</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        Create a beautiful wallpaper to share with your partner
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        activeOpacity={0.8}
        onPress={onCreatePress}
      >
        <LinearGradient
          colors={COLORS.gradient.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.emptyButtonGradient}
        >
          <Icon name="add-outline" size={22} color={COLORS.white} />
          <Text style={styles.emptyButtonText}>Create Wallpaper</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

/**
 * WallpaperHomeScreen - Main wallpaper tab screen.
 *
 * Displays the active wallpaper in a phone mockup preview, a grid
 * of user-created wallpapers, and a FAB for creating new wallpapers.
 */
const WallpaperHomeScreen = ({ navigation }) => {
  const { darkMode, colors } = useTheme();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);
  const wallpapers = useSelector(selectWallpapers);
  const activeWallpaper = useSelector(selectActiveWallpaper);

  const [refreshing, setRefreshing] = useState(false);

  const coupleId = coupleData?.id || userProfile?.coupleId;

  /**
   * Load wallpapers on mount and when coupleId changes.
   */
  useEffect(() => {
    if (coupleId) {
      dispatch(fetchWallpapers({ coupleId }));
    }
  }, [dispatch, coupleId]);

  /**
   * Pull-to-refresh handler.
   */
  const handleRefresh = useCallback(async () => {
    if (!coupleId) return;
    setRefreshing(true);
    await dispatch(fetchWallpapers({ coupleId }));
    setRefreshing(false);
  }, [dispatch, coupleId]);

  /**
   * Navigate to create wallpaper screen.
   */
  const handleCreateWallpaper = useCallback(() => {
    navigation.navigate('CreateWallpaper');
  }, [navigation]);

  /**
   * Navigate to draw on the active wallpaper.
   */
  const handleDrawOnIt = useCallback(() => {
    if (activeWallpaper) {
      navigation.navigate('WallpaperOverlay', {
        wallpaperId: activeWallpaper.id,
        wallpaperImageUrl: activeWallpaper.imageUrl,
      });
    }
  }, [navigation, activeWallpaper]);

  /**
   * Navigate to view active wallpaper details.
   */
  const handleActiveWallpaperPress = useCallback(() => {
    if (activeWallpaper) {
      navigation.navigate('ActiveWallpaperView', {
        wallpaperId: activeWallpaper.id,
      });
    }
  }, [navigation, activeWallpaper]);

  /**
   * Handle wallpaper card press - navigate to preview.
   */
  const handleWallpaperPress = useCallback(
    (wallpaper) => {
      navigation.navigate('WallpaperPreview', {
        wallpaperId: wallpaper.id,
        wallpaperImageUrl: wallpaper.imageUrl,
      });
    },
    [navigation],
  );

  /**
   * Render a grid item for the wallpapers list.
   */
  const renderWallpaperItem = useCallback(
    ({ item, index }) => (
      <WallpaperCard
        wallpaper={item}
        index={index}
        onPress={handleWallpaperPress}
        colors={colors}
      />
    ),
    [handleWallpaperPress, colors],
  );

  const keyExtractor = useCallback((item) => item.id, []);

  const nonActiveWallpapers = wallpapers.filter(
    (w) => !w.isActive || w.id !== activeWallpaper?.id,
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.bg}
      />

      {/* Header */}
      <Animated.View
        entering={FadeInDown.duration(500)}
        style={[styles.header, { backgroundColor: colors.bg }]}
      >
        <View style={styles.headerLeft}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Wallpapers</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {wallpapers.length} wallpaper{wallpapers.length !== 1 ? 's' : ''}{' '}
            created
          </Text>
        </View>
        <TouchableOpacity
          style={styles.headerCreateBtn}
          activeOpacity={0.7}
          onPress={handleCreateWallpaper}
        >
          <LinearGradient
            colors={COLORS.gradient.primary}
            style={styles.headerCreateGradient}
          >
            <Icon name="add" size={20} color={COLORS.white} />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {wallpapers.length === 0 ? (
        <EmptyState onCreatePress={handleCreateWallpaper} colors={colors} />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        >
          {/* Active Wallpaper Section */}
          {activeWallpaper && (
            <Animated.View
              entering={FadeInDown.delay(100).duration(500)}
              style={styles.section}
            >
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.sectionDot} />
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Active Wallpaper</Text>
                </View>
                <TouchableOpacity
                  onPress={handleActiveWallpaperPress}
                  activeOpacity={0.7}
                >
                  <Text style={styles.seeAllText}>View Details</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleActiveWallpaperPress}
                style={[styles.activeWallpaperCard, { backgroundColor: colors.card }]}
              >
                <LinearGradient
                  colors={['#FFF5F5', '#FFF0F6']}
                  style={styles.activeWallpaperGradient}
                >
                  <View style={styles.activeWallpaperContent}>
                    <PhoneMockup
                      imageUrl={activeWallpaper.imageUrl}
                      width={PHONE_MOCKUP_WIDTH * 0.65}
                      height={PHONE_MOCKUP_HEIGHT * 0.65}
                    />
                    <View style={styles.activeWallpaperInfo}>
                      <View style={styles.activeStatusRow}>
                        <View style={styles.activeStatusDot} />
                        <Text style={styles.activeStatusText}>
                          Currently Active
                        </Text>
                      </View>
                      <Text style={[styles.activeWallpaperDate, { color: colors.text }]}>
                        Created{' '}
                        {activeWallpaper.createdAt
                          ? new Date(
                              activeWallpaper.createdAt,
                            ).toLocaleDateString('en-US', {
                              month: 'long',
                              day: 'numeric',
                            })
                          : 'recently'}
                      </Text>
                      <Text style={[styles.activeOverlayInfo, { color: colors.textSecondary }]}>
                        {activeWallpaper.overlayDrawings?.length || 0} drawing
                        overlay
                        {(activeWallpaper.overlayDrawings?.length || 0) !== 1
                          ? 's'
                          : ''}
                      </Text>

                      {/* Draw on It Button */}
                      <TouchableOpacity
                        style={styles.drawOnItButton}
                        activeOpacity={0.8}
                        onPress={handleDrawOnIt}
                      >
                        <LinearGradient
                          colors={COLORS.gradient.love}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.drawOnItGradient}
                        >
                          <Icon
                            name="brush-outline"
                            size={18}
                            color={COLORS.white}
                          />
                          <Text style={styles.drawOnItText}>Draw on It</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Your Wallpapers Grid Section */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(500)}
            style={styles.section}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View
                  style={[
                    styles.sectionDot,
                    { backgroundColor: COLORS.purple },
                  ]}
                />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Wallpapers</Text>
              </View>
              <Text style={[styles.sectionCount, { backgroundColor: colors.surface, color: colors.textSecondary }]}>
                {nonActiveWallpapers.length}
              </Text>
            </View>

            <View style={styles.wallpaperGrid}>
              {nonActiveWallpapers.map((wallpaper, index) => (
                <WallpaperCard
                  key={wallpaper.id}
                  wallpaper={wallpaper}
                  index={index}
                  onPress={handleWallpaperPress}
                  colors={colors}
                />
              ))}
            </View>
          </Animated.View>

          {/* Bottom spacer for FAB */}
          <View style={styles.bottomSpacer} />
        </ScrollView>
      )}

      {/* FAB - Create New Wallpaper */}
      {wallpapers.length > 0 && (
        <Animated.View
          entering={SlideInRight.delay(400).duration(500)}
          style={styles.fabContainer}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleCreateWallpaper}
          >
            <LinearGradient
              colors={COLORS.gradient.primary}
              style={styles.fab}
            >
              <Icon name="add" size={28} color={COLORS.white} />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      )}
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
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.huge,
    paddingBottom: SPACING.base,
    backgroundColor: COLORS.background.light,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xxxl,
    color: COLORS.text.light,
  },
  headerSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginTop: 2,
  },
  headerCreateBtn: {
    borderRadius: RADIUS.full,
    ...SHADOWS.md,
  },
  headerCreateGradient: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Scroll */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
  },

  /* Sections */
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.base,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginRight: SPACING.sm,
  },
  sectionTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
  },
  seeAllText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },
  sectionCount: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.grey500,
    backgroundColor: COLORS.grey100,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
  },

  /* Active Wallpaper Card */
  activeWallpaperCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  activeWallpaperGradient: {
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  activeWallpaperContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeWallpaperInfo: {
    flex: 1,
    marginLeft: SPACING.lg,
  },
  activeStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  activeStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: SPACING.xs,
  },
  activeStatusText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.xs,
    color: COLORS.success,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  activeWallpaperDate: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  activeOverlayInfo: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginBottom: SPACING.base,
  },

  /* Draw on It Button */
  drawOnItButton: {
    borderRadius: RADIUS.base,
    overflow: 'hidden',
    ...SHADOWS.colored(COLORS.primary),
  },
  drawOnItGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.base,
  },
  drawOnItText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.white,
    marginLeft: SPACING.sm,
  },

  /* Phone Mockup */
  phoneMockup: {
    backgroundColor: COLORS.grey900,
    borderRadius: RADIUS.xl,
    padding: 4,
    ...SHADOWS.lg,
  },
  phoneMockupInner: {
    flex: 1,
    borderRadius: RADIUS.xl - 2,
    overflow: 'hidden',
    backgroundColor: COLORS.grey800,
  },
  phoneStatusBar: {
    height: 20,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
    backgroundColor: 'rgba(0,0,0,0.2)',
    zIndex: 1,
  },
  phoneNotch: {
    width: 40,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.grey900,
  },
  phoneWallpaperImage: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.xl - 2,
  },
  phoneHomeIndicator: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.grey600,
    alignSelf: 'center',
    marginTop: 4,
  },

  /* Wallpaper Grid */
  wallpaperGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },

  /* Wallpaper Card */
  wallpaperCard: {
    width: CARD_WIDTH,
    borderRadius: RADIUS.base,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  cardImageContainer: {
    width: '100%',
    height: CARD_WIDTH * 1.4,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  activeBadge: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  activeBadgeText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: 9,
    color: COLORS.white,
    marginLeft: 3,
  },
  overlayBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  overlayBadgeText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: 9,
    color: COLORS.white,
    marginLeft: 3,
  },
  cardInfo: {
    padding: SPACING.md,
  },
  cardDate: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardMetaText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.grey500,
    marginLeft: 4,
  },

  /* Empty State */
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxxl,
  },
  emptyIllustration: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  emptyCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyHeartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  emptyHeart: {
    fontSize: 20,
    color: COLORS.primary,
  },
  emptyHeartSmall: {
    fontSize: 14,
    opacity: 0.6,
  },
  emptyTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.xxl,
    color: COLORS.text.light,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xxl,
  },
  emptyButton: {
    borderRadius: RADIUS.base,
    overflow: 'hidden',
    ...SHADOWS.colored(COLORS.primary),
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.xxl,
    borderRadius: RADIUS.base,
  },
  emptyButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
    marginLeft: SPACING.sm,
  },

  /* FAB */
  fabContainer: {
    position: 'absolute',
    bottom: SPACING.xxl,
    right: SPACING.xl,
    ...SHADOWS.xl,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Bottom spacer */
  bottomSpacer: {
    height: 100,
  },
});

export default WallpaperHomeScreen;
