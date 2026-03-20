import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Platform,
  Alert,
  Share,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  SlideInDown,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectWallpapers,
  setActiveWallpaper,
  sendWallpaperToPartner,
} from '../../store/slices/wallpaperSlice';
import { selectUser, selectUserProfile } from '../../store/slices/authSlice';
import { selectCoupleData, selectPartnerProfile } from '../../store/slices/coupleSlice';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';
import { WALLPAPER_TARGETS } from '../../utils/constants';

const PHONE_WIDTH = SCREEN.width * 0.65;
const PHONE_HEIGHT = PHONE_WIDTH * 2.05;

/**
 * Simulated app icon for the home screen preview.
 */
const AppIcon = React.memo(({ color, icon, label }) => (
  <View style={styles.appIcon}>
    <View style={[styles.appIconSquare, { backgroundColor: color }]}>
      <Icon name={icon} size={18} color={COLORS.white} />
    </View>
    <Text style={styles.appIconLabel} numberOfLines={1}>
      {label}
    </Text>
  </View>
));

AppIcon.displayName = 'AppIcon';

/**
 * Simulated app icon grid for the home screen overlay.
 */
const HOME_SCREEN_APPS = [
  { icon: 'call', label: 'Phone', color: '#34C759' },
  { icon: 'chatbubble', label: 'Messages', color: '#34C759' },
  { icon: 'camera', label: 'Camera', color: '#8E8E93' },
  { icon: 'images', label: 'Photos', color: '#FF9500' },
  { icon: 'compass', label: 'Safari', color: '#007AFF' },
  { icon: 'musical-notes', label: 'Music', color: '#FF2D55' },
  { icon: 'mail', label: 'Mail', color: '#007AFF' },
  { icon: 'settings', label: 'Settings', color: '#8E8E93' },
  { icon: 'map', label: 'Maps', color: '#34C759' },
  { icon: 'logo-instagram', label: 'Instagram', color: '#E1306C' },
  { icon: 'heart', label: 'Draw', color: COLORS.primary },
  { icon: 'calendar', label: 'Calendar', color: '#FF3B30' },
];

/**
 * WallpaperPreviewScreen - Realistic phone preview for a wallpaper.
 *
 * Provides toggles for Home Screen vs Lock Screen views, time/date
 * overlay on lock screen, app icons grid on home screen, and apply
 * options (home/lock/both).
 */
const WallpaperPreviewScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { wallpaperId, wallpaperImageUrl } = route.params || {};

  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);
  const partnerProfile = useSelector(selectPartnerProfile);
  const wallpapers = useSelector(selectWallpapers);

  const wallpaper = useMemo(
    () => wallpapers.find((w) => w.id === wallpaperId),
    [wallpapers, wallpaperId],
  );

  const imageUrl = wallpaperImageUrl || wallpaper?.imageUrl;

  const [viewMode, setViewMode] = useState('lock'); // 'lock' | 'home'
  const [showApplySheet, setShowApplySheet] = useState(false);

  /**
   * Get the current time in HH:MM format.
   */
  const currentTime = useMemo(() => {
    const now = new Date();
    const hours = now.getHours();
    const mins = now.getMinutes().toString().padStart(2, '0');
    return `${hours}:${mins}`;
  }, []);

  /**
   * Get the current date formatted for lock screen.
   */
  const currentDate = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  }, []);

  /**
   * Handle apply option selection.
   */
  const handleApply = useCallback(
    (target) => {
      setShowApplySheet(false);

      if (wallpaper) {
        dispatch(setActiveWallpaper({ ...wallpaper, appliedTo: target }));
      }

      Alert.alert(
        'Wallpaper Applied!',
        target === WALLPAPER_TARGETS.BOTH
          ? 'Wallpaper set for both home and lock screen.'
          : `Wallpaper set for ${
              target === WALLPAPER_TARGETS.HOME ? 'home screen' : 'lock screen'
            }.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    },
    [dispatch, wallpaper, navigation],
  );

  /**
   * Handle edit navigation.
   */
  const handleEdit = useCallback(() => {
    navigation.navigate('CreateWallpaper', { wallpaperId, editMode: true });
  }, [navigation, wallpaperId]);

  /**
   * Handle share.
   */
  const handleShare = useCallback(async () => {
    try {
      await Share.share({
        message: 'Check out this wallpaper I made with Draw Together!',
        url: imageUrl || '',
      });
    } catch (error) {
      // Silently handle share cancellation
    }
  }, [imageUrl]);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Background blur */}
      <View style={styles.backgroundBlur}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            blurRadius={25}
          />
        ) : (
          <LinearGradient
            colors={COLORS.gradient.love}
            style={StyleSheet.absoluteFill}
          />
        )}
        <View style={styles.backgroundOverlay} />
      </View>

      {/* Header */}
      <Animated.View
        entering={FadeInDown.duration(400)}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={22} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Preview</Text>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={handleShare}
          activeOpacity={0.7}
        >
          <Icon name="share-outline" size={22} color={COLORS.white} />
        </TouchableOpacity>
      </Animated.View>

      {/* View Mode Toggle */}
      <Animated.View
        entering={FadeIn.delay(100).duration(400)}
        style={styles.toggleContainer}
      >
        <View style={styles.toggleBar}>
          <TouchableOpacity
            style={[styles.toggleOption, viewMode === 'lock' && styles.toggleOptionActive]}
            onPress={() => setViewMode('lock')}
            activeOpacity={0.7}
          >
            <Icon
              name="lock-closed"
              size={16}
              color={viewMode === 'lock' ? COLORS.white : COLORS.grey400}
            />
            <Text
              style={[
                styles.toggleLabel,
                viewMode === 'lock' && styles.toggleLabelActive,
              ]}
            >
              Lock Screen
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleOption, viewMode === 'home' && styles.toggleOptionActive]}
            onPress={() => setViewMode('home')}
            activeOpacity={0.7}
          >
            <Icon
              name="apps"
              size={16}
              color={viewMode === 'home' ? COLORS.white : COLORS.grey400}
            />
            <Text
              style={[
                styles.toggleLabel,
                viewMode === 'home' && styles.toggleLabelActive,
              ]}
            >
              Home Screen
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Phone Mockup */}
      <Animated.View
        entering={FadeIn.delay(200).duration(600)}
        style={styles.phoneContainer}
      >
        <View style={styles.phoneFrame}>
          <View style={styles.phoneInner}>
            {/* Notch */}
            <View style={styles.phoneNotch} />

            {/* Screen */}
            <View style={styles.phoneScreen}>
              {/* Wallpaper Image */}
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

              {/* Lock Screen Overlay */}
              {viewMode === 'lock' && (
                <View style={styles.lockScreenOverlay}>
                  {/* Status Bar Icons */}
                  <View style={styles.lockStatusBar}>
                    <Text style={styles.lockStatusText}>9:41</Text>
                    <View style={styles.lockStatusIcons}>
                      <Icon name="cellular" size={12} color={COLORS.white} />
                      <Icon name="wifi" size={12} color={COLORS.white} />
                      <Icon name="battery-full" size={12} color={COLORS.white} />
                    </View>
                  </View>

                  {/* Time */}
                  <View style={styles.lockTimeContainer}>
                    <Text style={styles.lockTime}>{currentTime}</Text>
                    <Text style={styles.lockDate}>{currentDate}</Text>
                  </View>

                  {/* Bottom Lock Indicators */}
                  <View style={styles.lockBottom}>
                    <View style={styles.lockIconRow}>
                      <TouchableOpacity style={styles.lockQuickAction}>
                        <Icon name="flashlight" size={18} color={COLORS.white} />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.lockQuickAction}>
                        <Icon name="camera" size={18} color={COLORS.white} />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.lockHomeIndicator} />
                  </View>
                </View>
              )}

              {/* Home Screen Overlay */}
              {viewMode === 'home' && (
                <View style={styles.homeScreenOverlay}>
                  {/* Status Bar */}
                  <View style={styles.homeStatusBar}>
                    <Text style={styles.homeStatusText}>9:41</Text>
                    <View style={styles.homeStatusIcons}>
                      <Icon name="cellular" size={10} color={COLORS.white} />
                      <Icon name="wifi" size={10} color={COLORS.white} />
                      <Icon name="battery-full" size={10} color={COLORS.white} />
                    </View>
                  </View>

                  {/* App Icons Grid */}
                  <View style={styles.appGrid}>
                    {HOME_SCREEN_APPS.map((app, index) => (
                      <AppIcon
                        key={app.label}
                        icon={app.icon}
                        label={app.label}
                        color={app.color}
                      />
                    ))}
                  </View>

                  {/* Dock */}
                  <View style={styles.dock}>
                    <View style={styles.dockInner}>
                      {[
                        { icon: 'call', color: '#34C759' },
                        { icon: 'chatbubble', color: '#34C759' },
                        { icon: 'compass', color: '#007AFF' },
                        { icon: 'musical-notes', color: '#FF2D55' },
                      ].map((item) => (
                        <View
                          key={item.icon}
                          style={[styles.dockIcon, { backgroundColor: item.color }]}
                        >
                          <Icon name={item.icon} size={14} color={COLORS.white} />
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* Home Indicator */}
                  <View style={styles.homeIndicator} />
                </View>
              )}
            </View>

            {/* Phone frame home bar */}
            <View style={styles.phoneHomeBar} />
          </View>
        </View>
      </Animated.View>

      {/* Bottom Actions */}
      <Animated.View
        entering={FadeInUp.delay(400).duration(500)}
        style={styles.bottomActions}
      >
        <TouchableOpacity
          style={styles.editButton}
          onPress={handleEdit}
          activeOpacity={0.7}
        >
          <Icon name="create-outline" size={20} color={COLORS.white} />
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => setShowApplySheet(true)}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={COLORS.gradient.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.applyButtonGradient}
          >
            <Icon name="checkmark-circle" size={22} color={COLORS.white} />
            <Text style={styles.applyButtonText}>Apply</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareButton}
          onPress={handleShare}
          activeOpacity={0.7}
        >
          <Icon name="share-outline" size={20} color={COLORS.white} />
          <Text style={styles.shareButtonText}>Share</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Apply Options Bottom Sheet */}
      {showApplySheet && (
        <TouchableOpacity
          style={styles.sheetOverlay}
          activeOpacity={1}
          onPress={() => setShowApplySheet(false)}
        >
          <Animated.View
            entering={SlideInDown.duration(300)}
            style={styles.applySheet}
          >
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Apply Wallpaper</Text>
            <Text style={styles.sheetSubtitle}>
              Choose where to set this wallpaper
            </Text>

            <TouchableOpacity
              style={styles.applyOption}
              onPress={() => handleApply(WALLPAPER_TARGETS.HOME)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.applyOptionIcon,
                  { backgroundColor: COLORS.secondary + '15' },
                ]}
              >
                <Icon name="apps-outline" size={22} color={COLORS.secondary} />
              </View>
              <View style={styles.applyOptionInfo}>
                <Text style={styles.applyOptionTitle}>Home Screen</Text>
                <Text style={styles.applyOptionDesc}>
                  Set as your home screen background
                </Text>
              </View>
              <Icon name="chevron-forward" size={18} color={COLORS.grey400} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.applyOption}
              onPress={() => handleApply(WALLPAPER_TARGETS.LOCK)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.applyOptionIcon,
                  { backgroundColor: COLORS.purple + '15' },
                ]}
              >
                <Icon name="lock-closed-outline" size={22} color={COLORS.purple} />
              </View>
              <View style={styles.applyOptionInfo}>
                <Text style={styles.applyOptionTitle}>Lock Screen</Text>
                <Text style={styles.applyOptionDesc}>
                  Set as your lock screen background
                </Text>
              </View>
              <Icon name="chevron-forward" size={18} color={COLORS.grey400} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.applyOption, styles.applyOptionHighlight]}
              onPress={() => handleApply(WALLPAPER_TARGETS.BOTH)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.applyOptionIcon,
                  { backgroundColor: COLORS.primary + '15' },
                ]}
              >
                <Icon name="phone-portrait-outline" size={22} color={COLORS.primary} />
              </View>
              <View style={styles.applyOptionInfo}>
                <Text style={styles.applyOptionTitle}>Both Screens</Text>
                <Text style={styles.applyOptionDesc}>
                  Set for both home and lock screen
                </Text>
              </View>
              <Icon name="chevron-forward" size={18} color={COLORS.grey400} />
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },

  /* Background Blur */
  backgroundBlur: {
    ...StyleSheet.absoluteFillObject,
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : 40,
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.sm,
    zIndex: 5,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.white,
  },

  /* Toggle */
  toggleContainer: {
    alignItems: 'center',
    marginTop: SPACING.sm,
    zIndex: 5,
  },
  toggleBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: RADIUS.full,
    padding: 3,
  },
  toggleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  toggleOptionActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  toggleLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.grey400,
  },
  toggleLabelActive: {
    color: COLORS.white,
    fontFamily: FONTS.body.semiBold,
  },

  /* Phone Container */
  phoneContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  phoneFrame: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    backgroundColor: '#1C1C1E',
    borderRadius: RADIUS.xxl + 10,
    padding: 6,
    ...SHADOWS.xl,
  },
  phoneInner: {
    flex: 1,
    borderRadius: RADIUS.xxl + 4,
    overflow: 'hidden',
    backgroundColor: '#2C2C2E',
  },
  phoneNotch: {
    width: 80,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1C1C1E',
    alignSelf: 'center',
    marginTop: 10,
    zIndex: 5,
  },
  phoneScreen: {
    flex: 1,
    marginTop: -6,
    overflow: 'hidden',
  },
  phoneHomeBar: {
    width: 44,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#3A3A3C',
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 6,
  },

  /* Lock Screen Overlay */
  lockScreenOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  lockStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.lg,
  },
  lockStatusText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.xs,
    color: COLORS.white,
  },
  lockStatusIcons: {
    flexDirection: 'row',
    gap: 4,
  },
  lockTimeContainer: {
    alignItems: 'center',
    marginTop: -SPACING.huge,
  },
  lockTime: {
    fontFamily: FONTS.heading.bold,
    fontSize: 52,
    color: COLORS.white,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    letterSpacing: 2,
  },
  lockDate: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.white,
    opacity: 0.9,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  lockBottom: {
    paddingBottom: SPACING.base,
  },
  lockIconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xxl,
    marginBottom: SPACING.md,
  },
  lockQuickAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockHomeIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
    alignSelf: 'center',
  },

  /* Home Screen Overlay */
  homeScreenOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  homeStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.base,
  },
  homeStatusText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: 9,
    color: COLORS.white,
  },
  homeStatusIcons: {
    flexDirection: 'row',
    gap: 3,
  },

  /* App Icons Grid */
  appGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    justifyContent: 'center',
  },
  appIcon: {
    alignItems: 'center',
    width: '22%',
    marginBottom: SPACING.sm,
  },
  appIconSquare: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },
  appIconLabel: {
    fontFamily: FONTS.body.regular,
    fontSize: 7,
    color: COLORS.white,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 0.5 },
    textShadowRadius: 2,
    textAlign: 'center',
  },

  /* Dock */
  dock: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  dockInner: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  dockIcon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
    alignSelf: 'center',
    marginBottom: SPACING.xs,
  },

  /* Bottom Actions */
  bottomActions: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.xl,
    paddingBottom: Platform.OS === 'ios' ? SPACING.xxl : SPACING.lg,
    paddingTop: SPACING.md,
    gap: SPACING.md,
    alignItems: 'center',
    zIndex: 5,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    gap: SPACING.xs,
  },
  editButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.white,
  },
  applyButton: {
    flex: 1,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    ...SHADOWS.colored(COLORS.primary),
  },
  applyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
  },
  applyButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    gap: SPACING.xs,
  },
  shareButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.white,
  },

  /* Apply Sheet */
  sheetOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 20,
  },
  applySheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: Platform.OS === 'ios' ? SPACING.xxxl : SPACING.xxl,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.grey300,
    alignSelf: 'center',
    marginBottom: SPACING.base,
  },
  sheetTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  sheetSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
    marginBottom: SPACING.xl,
  },

  /* Apply Options */
  applyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.base,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.grey50,
  },
  applyOptionHighlight: {
    backgroundColor: COLORS.primary + '08',
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  applyOptionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  applyOptionInfo: {
    flex: 1,
  },
  applyOptionTitle: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
    marginBottom: 2,
  },
  applyOptionDesc: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
  },
});

export default WallpaperPreviewScreen;
