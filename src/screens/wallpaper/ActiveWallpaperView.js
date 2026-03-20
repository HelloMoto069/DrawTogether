import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
  Platform,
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
import {
  selectActiveWallpaper,
  selectWallpapers,
  setActiveWallpaper,
} from '../../store/slices/wallpaperSlice';
import { selectUser, selectUserProfile } from '../../store/slices/authSlice';
import { selectCoupleData, selectPartnerProfile } from '../../store/slices/coupleSlice';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';
import useTheme from '../../hooks/useTheme';

const PHONE_FRAME_WIDTH = SCREEN.width * 0.6;
const PHONE_FRAME_HEIGHT = PHONE_FRAME_WIDTH * 2.05;

/**
 * Phone mockup frame for the full-screen view.
 */
const PhoneFrame = ({ imageUrl, children }) => {
  return (
    <View style={styles.phoneFrame}>
      <View style={styles.phoneFrameInner}>
        {/* Notch */}
        <View style={styles.phoneFrameNotch} />
        {/* Screen */}
        <View style={styles.phoneFrameScreen}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={COLORS.gradient.love}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          )}
          {children}
        </View>
        {/* Home indicator */}
        <View style={styles.phoneFrameHomeBar} />
      </View>
    </View>
  );
};

/**
 * Overlay timeline item card.
 */
const OverlayTimelineItem = React.memo(({ overlay, index, partnerProfile, userId, themeColors }) => {
  const isMe = overlay.drawerId === userId;
  const drawerName = isMe ? 'You' : partnerProfile?.name || 'Partner';
  const timestamp = overlay.timestamp
    ? new Date(
        typeof overlay.timestamp === 'object'
          ? overlay.timestamp.seconds * 1000
          : overlay.timestamp,
      ).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '';

  return (
    <Animated.View
      entering={SlideInRight.delay(index * 100).duration(400)}
      style={styles.timelineItem}
    >
      {/* Timeline connector */}
      <View style={styles.timelineConnector}>
        <View
          style={[
            styles.timelineDot,
            { backgroundColor: isMe ? COLORS.primary : COLORS.pink },
          ]}
        >
          <Icon
            name={isMe ? 'brush' : 'heart'}
            size={10}
            color={COLORS.white}
          />
        </View>
        {index > 0 && <View style={styles.timelineLine} />}
      </View>

      {/* Card */}
      <View style={[styles.timelineCard, themeColors && { backgroundColor: themeColors.card }]}>
        <View style={styles.timelineCardHeader}>
          <View style={styles.timelineAvatarContainer}>
            <View
              style={[
                styles.timelineAvatar,
                {
                  backgroundColor: isMe
                    ? COLORS.primary + '15'
                    : COLORS.pink + '15',
                },
              ]}
            >
              <Icon
                name={isMe ? 'person' : 'heart'}
                size={14}
                color={isMe ? COLORS.primary : COLORS.pink}
              />
            </View>
            <View style={styles.timelineInfo}>
              <Text style={[styles.timelineDrawer, themeColors && { color: themeColors.text }]}>{drawerName}</Text>
              <Text style={[styles.timelineDate, themeColors && { color: themeColors.textSecondary }]}>{timestamp}</Text>
            </View>
          </View>
        </View>
        {overlay.imageUrl && (
          <View style={styles.timelinePreview}>
            <Image
              source={{ uri: overlay.imageUrl }}
              style={styles.timelinePreviewImage}
              resizeMode="cover"
            />
          </View>
        )}
      </View>
    </Animated.View>
  );
});

OverlayTimelineItem.displayName = 'OverlayTimelineItem';

/**
 * ActiveWallpaperView - Full-screen view of the currently active wallpaper.
 *
 * Shows the wallpaper in a phone mockup frame, a timeline of overlays,
 * and action buttons to draw, change, or remove the wallpaper.
 */
const ActiveWallpaperView = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { darkMode, colors } = useTheme();
  const { wallpaperId } = route.params || {};

  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);
  const partnerProfile = useSelector(selectPartnerProfile);
  const activeWallpaper = useSelector(selectActiveWallpaper);
  const wallpapers = useSelector(selectWallpapers);

  const wallpaper = useMemo(() => {
    if (wallpaperId) {
      return wallpapers.find((w) => w.id === wallpaperId) || activeWallpaper;
    }
    return activeWallpaper;
  }, [wallpaperId, wallpapers, activeWallpaper]);

  const overlays = useMemo(() => {
    if (!wallpaper?.overlayDrawings) return [];
    return [...wallpaper.overlayDrawings].reverse();
  }, [wallpaper]);

  const createdDate = wallpaper?.createdAt
    ? new Date(wallpaper.createdAt).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  /**
   * Navigate to draw on the wallpaper.
   */
  const handleDrawOnIt = useCallback(() => {
    if (wallpaper) {
      navigation.navigate('WallpaperOverlay', {
        wallpaperId: wallpaper.id,
        wallpaperImageUrl: wallpaper.imageUrl,
      });
    }
  }, [navigation, wallpaper]);

  /**
   * Navigate to create a new wallpaper.
   */
  const handleChangeWallpaper = useCallback(() => {
    navigation.navigate('CreateWallpaper');
  }, [navigation]);

  /**
   * Remove/deactivate the wallpaper with confirmation.
   */
  const handleRemoveWallpaper = useCallback(() => {
    Alert.alert(
      'Remove Wallpaper',
      'Are you sure you want to remove this as your active wallpaper?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            dispatch(setActiveWallpaper(null));
            navigation.goBack();
          },
        },
      ],
    );
  }, [dispatch, navigation]);

  if (!wallpaper) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.bg }]}>
        <StatusBar
          barStyle={colors.statusBar}
          backgroundColor={colors.bg}
        />
        <Icon name="image-outline" size={64} color={colors.icon} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No active wallpaper</Text>
        <TouchableOpacity
          style={[styles.emptyBackBtn, { backgroundColor: colors.surface }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.emptyBackText, { color: colors.text }]}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.bg}
      />

      {/* Header */}
      <Animated.View
        entering={FadeInDown.duration(400)}
        style={[styles.header, { backgroundColor: colors.bg }]}
      >
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.surface }]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Active Wallpaper</Text>
        <TouchableOpacity
          style={[styles.moreButton, { backgroundColor: colors.surface }]}
          onPress={handleRemoveWallpaper}
          activeOpacity={0.7}
        >
          <Icon name="ellipsis-horizontal" size={22} color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Phone Mockup */}
        <Animated.View
          entering={FadeIn.delay(100).duration(600)}
          style={styles.phoneSection}
        >
          <PhoneFrame imageUrl={wallpaper.imageUrl}>
            {/* Show overlay count badge */}
            {overlays.length > 0 && (
              <View style={styles.phoneOverlayBadge}>
                <Icon name="layers" size={12} color={COLORS.white} />
                <Text style={styles.phoneOverlayBadgeText}>
                  {overlays.length}
                </Text>
              </View>
            )}
          </PhoneFrame>
        </Animated.View>

        {/* Info Card */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(500)}
          style={[styles.infoCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Created</Text>
              <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>
                {createdDate || 'Recently'}
              </Text>
            </View>
            <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Overlays</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{overlays.length}</Text>
            </View>
            <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Applied To</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {wallpaper.appliedTo === 'both'
                  ? 'Both'
                  : wallpaper.appliedTo === 'self'
                  ? 'You'
                  : 'Partner'}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View
          entering={FadeInDown.delay(300).duration(500)}
          style={styles.actionButtons}
        >
          <TouchableOpacity
            style={styles.primaryAction}
            onPress={handleDrawOnIt}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={COLORS.gradient.love}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryActionGradient}
            >
              <Icon name="brush-outline" size={22} color={COLORS.white} />
              <Text style={styles.primaryActionText}>Draw on It</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.secondaryActionsRow}>
            <TouchableOpacity
              style={[styles.secondaryAction, { backgroundColor: colors.card }]}
              onPress={handleChangeWallpaper}
              activeOpacity={0.7}
            >
              <Icon name="swap-horizontal-outline" size={20} color={COLORS.purple} />
              <Text style={styles.secondaryActionText}>Change</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryAction, styles.dangerAction, { backgroundColor: colors.card }]}
              onPress={handleRemoveWallpaper}
              activeOpacity={0.7}
            >
              <Icon name="close-circle-outline" size={20} color={COLORS.error} />
              <Text style={[styles.secondaryActionText, styles.dangerActionText]}>
                Remove
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Overlay History Timeline */}
        {overlays.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(400).duration(500)}
            style={styles.timelineSection}
          >
            <View style={styles.timelineSectionHeader}>
              <View style={styles.timelineTitleRow}>
                <Icon name="time-outline" size={18} color={colors.text} />
                <Text style={[styles.timelineSectionTitle, { color: colors.text }]}>
                  Overlay History
                </Text>
              </View>
              <Text style={[styles.timelineCount, { color: colors.textSecondary, backgroundColor: colors.surface }]}>{overlays.length}</Text>
            </View>

            {overlays.map((overlay, index) => (
              <OverlayTimelineItem
                key={`${overlay.drawerId}_${index}`}
                overlay={overlay}
                index={index}
                partnerProfile={partnerProfile}
                userId={user?.uid}
                themeColors={darkMode ? colors : null}
              />
            ))}
          </Animated.View>
        )}

        {/* Empty Overlay State */}
        {overlays.length === 0 && (
          <Animated.View
            entering={FadeIn.delay(400).duration(500)}
            style={styles.emptyOverlaySection}
          >
            <View style={[styles.emptyOverlayIcon, { backgroundColor: colors.surface }]}>
              <Icon name="brush-outline" size={32} color={colors.icon} />
            </View>
            <Text style={[styles.emptyOverlayTitle, { color: colors.text }]}>No Overlays Yet</Text>
            <Text style={[styles.emptyOverlaySubtitle, { color: colors.textSecondary }]}>
              Draw on this wallpaper to leave a sweet surprise for your partner
            </Text>
          </Animated.View>
        )}

        {/* Bottom spacer */}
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

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : 40,
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.background.light,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
  },
  moreButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Scroll */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
  },

  /* Phone Mockup */
  phoneSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  phoneFrame: {
    width: PHONE_FRAME_WIDTH,
    height: PHONE_FRAME_HEIGHT,
    backgroundColor: COLORS.grey900,
    borderRadius: RADIUS.xxl + 8,
    padding: 6,
    ...SHADOWS.xl,
  },
  phoneFrameInner: {
    flex: 1,
    borderRadius: RADIUS.xxl + 2,
    overflow: 'hidden',
    backgroundColor: COLORS.grey800,
  },
  phoneFrameNotch: {
    width: 70,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.grey900,
    alignSelf: 'center',
    marginTop: 10,
    zIndex: 2,
  },
  phoneFrameScreen: {
    flex: 1,
    marginTop: -4,
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
  },
  phoneFrameHomeBar: {
    width: 44,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.grey600,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 6,
  },
  phoneOverlayBadge: {
    position: 'absolute',
    bottom: SPACING.md,
    right: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  phoneOverlayBadgeText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.xs,
    color: COLORS.white,
  },

  /* Info Card */
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.md,
    marginBottom: SPACING.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoLabel: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.textSecondary.light,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  infoValue: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.text.light,
  },
  infoDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.grey200,
    marginHorizontal: SPACING.sm,
  },

  /* Action Buttons */
  actionButtons: {
    marginBottom: SPACING.xl,
  },
  primaryAction: {
    borderRadius: RADIUS.base,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.colored(COLORS.primary),
  },
  primaryActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    borderRadius: RADIUS.base,
    gap: SPACING.sm,
  },
  primaryActionText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  secondaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.base,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.purple + '25',
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  secondaryActionText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.purple,
  },
  dangerAction: {
    borderColor: COLORS.error + '25',
  },
  dangerActionText: {
    color: COLORS.error,
  },

  /* Timeline Section */
  timelineSection: {
    marginBottom: SPACING.xl,
  },
  timelineSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.base,
  },
  timelineTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  timelineSectionTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
  },
  timelineCount: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.grey500,
    backgroundColor: COLORS.grey100,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
  },

  /* Timeline Item */
  timelineItem: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  timelineConnector: {
    width: 30,
    alignItems: 'center',
  },
  timelineDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  timelineLine: {
    position: 'absolute',
    top: -SPACING.md - 10,
    width: 2,
    height: SPACING.md + 10,
    backgroundColor: COLORS.grey200,
  },
  timelineCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginLeft: SPACING.sm,
    ...SHADOWS.sm,
  },
  timelineCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timelineAvatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  timelineInfo: {},
  timelineDrawer: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.text.light,
  },
  timelineDate: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.textSecondary.light,
  },
  timelinePreview: {
    marginTop: SPACING.sm,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
  },
  timelinePreviewImage: {
    width: '100%',
    height: 80,
    borderRadius: RADIUS.sm,
  },

  /* Empty Overlay State */
  emptyOverlaySection: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyOverlayIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyOverlayTitle: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  emptyOverlaySubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 260,
  },

  /* Empty Container (no wallpaper) */
  emptyContainer: {
    flex: 1,
    backgroundColor: COLORS.background.light,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxl,
  },
  emptyText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.base,
    color: COLORS.grey500,
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
  },
  emptyBackBtn: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.base,
    backgroundColor: COLORS.grey100,
  },
  emptyBackText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.text.light,
  },

  /* Bottom Spacer */
  bottomSpacer: {
    height: SPACING.xxl,
  },
});

export default ActiveWallpaperView;
