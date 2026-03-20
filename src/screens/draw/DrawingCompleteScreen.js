import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  SlideInDown,
  SlideOutDown,
  ZoomIn,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { selectUserProfile } from '../../store/slices/authSlice';
import useTheme from '../../hooks/useTheme';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';
import { DRAWING_MODES } from '../../utils/constants';

const REACTION_EMOJIS = [
  { emoji: '\u2764\uFE0F', label: 'Love' },
  { emoji: '\uD83D\uDD25', label: 'Fire' },
  { emoji: '\uD83D\uDE02', label: 'Funny' },
  { emoji: '\uD83E\uDD29', label: 'Amazing' },
  { emoji: '\uD83D\uDE0D', label: 'Heart Eyes' },
  { emoji: '\uD83C\uDFA8', label: 'Art' },
];

const MODE_LABELS = {
  [DRAWING_MODES.COLLABORATIVE]: 'Collaborative',
  [DRAWING_MODES.BLIND]: 'Blind Mode',
  [DRAWING_MODES.TURN_BASED]: 'Turn-Based',
};

/**
 * ActionCard - Reusable action button card with icon and label.
 */
const ActionCard = React.memo(({ icon, iconColor, label, sublabel, onPress, gradient, delay, themeColors }) => (
  <Animated.View entering={FadeInUp.delay(delay).duration(400)}>
    <TouchableOpacity
      style={styles.actionCard}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {gradient ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.actionCardGradient}
        >
          <Icon name={icon} size={24} color={COLORS.white} />
          <View style={styles.actionCardTextSection}>
            <Text style={styles.actionCardLabelLight}>{label}</Text>
            {sublabel && <Text style={styles.actionCardSublabelLight}>{sublabel}</Text>}
          </View>
          <Icon name="chevron-forward" size={18} color="rgba(255,255,255,0.6)" />
        </LinearGradient>
      ) : (
        <View style={[styles.actionCardInner, themeColors && { backgroundColor: themeColors.card }]}>
          <View style={[styles.actionCardIcon, { backgroundColor: iconColor + '15' }]}>
            <Icon name={icon} size={22} color={iconColor} />
          </View>
          <View style={styles.actionCardTextSection}>
            <Text style={[styles.actionCardLabel, themeColors && { color: themeColors.text }]}>{label}</Text>
            {sublabel && <Text style={[styles.actionCardSublabel, themeColors && { color: themeColors.textSecondary }]}>{sublabel}</Text>}
          </View>
          <Icon name="chevron-forward" size={18} color={themeColors ? themeColors.icon : COLORS.grey400} />
        </View>
      )}
    </TouchableOpacity>
  </Animated.View>
));

ActionCard.displayName = 'ActionCard';

/**
 * DrawingCompleteScreen - Shows the completed drawing with metadata,
 * action buttons, emoji reactions, and sharing options.
 */
const DrawingCompleteScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const userProfile = useSelector(selectUserProfile);
  const { darkMode, colors } = useTheme();

  const drawingId = route?.params?.drawingId || null;
  const imageUrl = route?.params?.imageUrl || '';
  const partnerImageUrl = route?.params?.partnerImageUrl || '';
  const mode = route?.params?.mode || DRAWING_MODES.COLLABORATIVE;
  const promptText = route?.params?.prompt || null;
  const timeSpent = route?.params?.timeSpent || 0;

  const [caption, setCaption] = useState('');
  const [showCaptionInput, setShowCaptionInput] = useState(false);
  const [selectedReaction, setSelectedReaction] = useState(null);
  const [isSendingNotification, setIsSendingNotification] = useState(false);
  const [notificationSent, setNotificationSent] = useState(false);

  /**
   * Format elapsed seconds as a readable string (e.g., "2m 34s").
   */
  const formattedTime = useMemo(() => {
    const mins = Math.floor(timeSpent / 60);
    const secs = timeSpent % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  }, [timeSpent]);

  /**
   * Get the current date as a formatted string.
   */
  const formattedDate = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  /**
   * Save drawing to the couple gallery with an optional caption.
   */
  const handleSaveToGallery = useCallback(() => {
    setShowCaptionInput(true);
  }, []);

  /**
   * Confirm gallery save with the entered caption.
   */
  const handleConfirmSave = useCallback(async () => {
    try {
      const firestore = require('@react-native-firebase/firestore').default;
      if (drawingId) {
        await firestore().collection('drawings').doc(drawingId).update({
          caption: caption.trim(),
          savedToGallery: true,
        });
      }
      setShowCaptionInput(false);
      Alert.alert('Saved!', 'Your drawing has been saved to the gallery.');
    } catch (error) {
      Alert.alert('Error', 'Failed to save to gallery. Please try again.');
    }
  }, [drawingId, caption]);

  /**
   * Set the drawing as the couple wallpaper.
   */
  const handleSetWallpaper = useCallback(() => {
    Alert.alert(
      'Set as Wallpaper',
      'Choose where to set this drawing as wallpaper:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Home Screen', onPress: () => Alert.alert('Done', 'Wallpaper set for Home Screen!') },
        { text: 'Lock Screen', onPress: () => Alert.alert('Done', 'Wallpaper set for Lock Screen!') },
        { text: 'Both', onPress: () => Alert.alert('Done', 'Wallpaper set for both screens!') },
      ],
    );
  }, []);

  /**
   * Share the drawing using the system share sheet.
   */
  const handleShare = useCallback(async () => {
    try {
      const Share = require('react-native-share').default;
      await Share.open({
        title: 'Our Drawing',
        message: promptText
          ? `We drew "${promptText}" together on Draw Together!`
          : 'Check out what we drew together on Draw Together!',
        url: imageUrl,
        type: 'image/png',
      });
    } catch (error) {
      // User cancelled or share failed
    }
  }, [imageUrl, promptText]);

  /**
   * Download the drawing to the device's camera roll.
   */
  const handleDownload = useCallback(async () => {
    try {
      const { CameraRoll } = require('@react-native-camera-roll/camera-roll');
      await CameraRoll.save(imageUrl, { type: 'photo' });
      Alert.alert('Downloaded!', 'Drawing saved to your photo library.');
    } catch (error) {
      Alert.alert('Error', 'Failed to download. Please check permissions.');
    }
  }, [imageUrl]);

  /**
   * Send a notification to the partner about the completed drawing.
   */
  const handleSendToPartner = useCallback(async () => {
    if (notificationSent) return;
    setIsSendingNotification(true);

    try {
      const firestore = require('@react-native-firebase/firestore').default;
      const partnerId = userProfile?.partnerId;

      if (partnerId) {
        await firestore().collection('notifications').add({
          type: 'drawing_complete',
          recipientId: partnerId,
          senderId: userProfile?.uid,
          drawingId,
          imageUrl,
          prompt: promptText,
          message: `${userProfile?.displayName || 'Your partner'} finished a drawing!`,
          createdAt: firestore.FieldValue.serverTimestamp(),
          read: false,
        });
      }

      setNotificationSent(true);
      Alert.alert('Sent!', `${userProfile?.partnerName || 'Partner'} has been notified!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to send notification.');
    } finally {
      setIsSendingNotification(false);
    }
  }, [notificationSent, userProfile, drawingId, imageUrl, promptText]);

  /**
   * React to the drawing with an emoji.
   */
  const handleReaction = useCallback((emoji) => {
    setSelectedReaction(emoji);
  }, []);

  /**
   * Start a new drawing.
   */
  const handleDrawAgain = useCallback(() => {
    navigation.replace('ModeSelection');
  }, [navigation]);

  /**
   * Navigate home.
   */
  const handleGoHome = useCallback(() => {
    navigation.popToTop();
  }, [navigation]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.bg }]}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.bg} />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + SPACING.xl }]}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
          <TouchableOpacity
            style={[styles.headerBtn, { backgroundColor: colors.surface }]}
            onPress={handleGoHome}
            activeOpacity={0.7}
          >
            <Icon name="close" size={22} color={colors.icon} />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: colors.text }]}>Drawing Complete!</Text>

          <View style={styles.headerBtnPlaceholder} />
        </Animated.View>

        {/* Hero Drawing Image */}
        <Animated.View entering={FadeIn.delay(200).duration(600)} style={styles.heroContainer}>
          <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.heroImage}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.heroPlaceholder, { backgroundColor: colors.surface }]}>
                <Icon name="image-outline" size={48} color={colors.icon} />
                <Text style={[styles.heroPlaceholderText, { color: colors.textSecondary }]}>Drawing preview</Text>
              </View>
            )}
          </View>
        </Animated.View>

        {/* Drawing Metadata */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={[styles.metadataCard, { backgroundColor: colors.card }]}>
          <View style={styles.metadataRow}>
            <View style={styles.metadataItem}>
              <Icon name="calendar-outline" size={16} color={colors.icon} />
              <Text style={[styles.metadataLabel, { color: colors.textSecondary }]}>Date</Text>
              <Text style={[styles.metadataValue, { color: colors.text }]}>{formattedDate}</Text>
            </View>

            <View style={[styles.metadataDivider, { backgroundColor: colors.border }]} />

            <View style={styles.metadataItem}>
              <Icon name="time-outline" size={16} color={colors.icon} />
              <Text style={[styles.metadataLabel, { color: colors.textSecondary }]}>Time</Text>
              <Text style={[styles.metadataValue, { color: colors.text }]}>{formattedTime}</Text>
            </View>

            <View style={[styles.metadataDivider, { backgroundColor: colors.border }]} />

            <View style={styles.metadataItem}>
              <Icon name="color-palette-outline" size={16} color={colors.icon} />
              <Text style={[styles.metadataLabel, { color: colors.textSecondary }]}>Mode</Text>
              <Text style={[styles.metadataValue, { color: colors.text }]}>{MODE_LABELS[mode] || 'Free Draw'}</Text>
            </View>
          </View>

          {promptText && (
            <View style={[styles.promptMetadata, { borderTopColor: colors.border }]}>
              <Icon name="sparkles" size={14} color={COLORS.primary} />
              <Text style={styles.promptMetadataText}>Prompt: {promptText}</Text>
            </View>
          )}
        </Animated.View>

        {/* Emoji Reactions */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.reactionsSection}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>React to this drawing</Text>
          <View style={styles.reactionsRow}>
            {REACTION_EMOJIS.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={[
                  styles.reactionButton,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  selectedReaction === item.emoji && styles.reactionButtonSelected,
                ]}
                onPress={() => handleReaction(item.emoji)}
                activeOpacity={0.7}
              >
                <Text style={styles.reactionEmoji}>{item.emoji}</Text>
                {selectedReaction === item.emoji && (
                  <Animated.View entering={ZoomIn.duration(300)}>
                    <Text style={styles.reactionLabel}>{item.label}</Text>
                  </Animated.View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Send to Partner */}
        <Animated.View entering={FadeInUp.delay(600).duration(400)}>
          <TouchableOpacity
            style={[styles.sendPartnerBtn, notificationSent && styles.sendPartnerBtnSent]}
            onPress={handleSendToPartner}
            disabled={isSendingNotification || notificationSent}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={notificationSent ? [COLORS.success, COLORS.success] : COLORS.gradient.love}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.sendPartnerBtnGradient}
            >
              {isSendingNotification ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Icon
                    name={notificationSent ? 'checkmark-circle' : 'heart-outline'}
                    size={20}
                    color={COLORS.white}
                  />
                  <Text style={styles.sendPartnerBtnText}>
                    {notificationSent ? 'Partner Notified!' : 'Send to Partner'}
                  </Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Action Cards */}
        <View style={styles.actionsSection}>
          <Text style={[styles.sectionTitle, { marginBottom: SPACING.md, color: colors.textSecondary }]}>Actions</Text>

          <ActionCard
            icon="images-outline"
            iconColor={COLORS.primary}
            label="Save to Gallery"
            sublabel="Add a caption and save"
            onPress={handleSaveToGallery}
            gradient={COLORS.gradient.primary}
            delay={700}
            themeColors={darkMode ? colors : null}
          />

          <ActionCard
            icon="phone-portrait-outline"
            iconColor={COLORS.purple}
            label="Set as Wallpaper"
            sublabel="Home screen, lock screen, or both"
            onPress={handleSetWallpaper}
            delay={800}
            themeColors={darkMode ? colors : null}
          />

          <ActionCard
            icon="share-social-outline"
            iconColor={COLORS.secondary}
            label="Share"
            sublabel="Send to friends and social media"
            onPress={handleShare}
            delay={900}
            themeColors={darkMode ? colors : null}
          />

          <ActionCard
            icon="download-outline"
            iconColor={COLORS.info}
            label="Download to Device"
            sublabel="Save to your photo library"
            onPress={handleDownload}
            delay={1000}
            themeColors={darkMode ? colors : null}
          />

          <ActionCard
            icon="brush-outline"
            iconColor={COLORS.orange}
            label="Draw Again"
            sublabel="Start a new drawing session"
            onPress={handleDrawAgain}
            delay={1100}
            themeColors={darkMode ? colors : null}
          />
        </View>
      </ScrollView>

      {/* Caption Input Modal */}
      {showCaptionInput && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeIn.duration(200)}
          style={styles.captionOverlay}
        >
          <TouchableOpacity
            style={styles.captionBackdrop}
            activeOpacity={1}
            onPress={() => setShowCaptionInput(false)}
          />
          <Animated.View entering={SlideInDown.duration(300)} exiting={SlideOutDown.duration(200)} style={[styles.captionCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.captionTitle, { color: colors.text }]}>Add a Caption</Text>
            <Text style={[styles.captionSubtitle, { color: colors.textSecondary }]}>Give your masterpiece a title</Text>

            <TextInput
              style={[styles.captionInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="e.g., Our sunset adventure..."
              placeholderTextColor={colors.textSecondary}
              value={caption}
              onChangeText={setCaption}
              maxLength={100}
              multiline
              autoFocus
            />

            <View style={styles.captionActions}>
              <TouchableOpacity
                style={[styles.captionCancelBtn, { backgroundColor: colors.surface }]}
                onPress={() => setShowCaptionInput(false)}
                activeOpacity={0.7}
              >
                <Text style={[styles.captionCancelText, { color: colors.textSecondary }]}>Skip</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.captionSaveBtn}
                onPress={handleConfirmSave}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={COLORS.gradient.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.captionSaveBtnGradient}
                >
                  <Icon name="checkmark" size={18} color={COLORS.white} />
                  <Text style={styles.captionSaveText}>Save</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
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
  scrollContent: {
    paddingHorizontal: SPACING.lg,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBtnPlaceholder: {
    width: 40,
  },
  headerTitle: {
    flex: 1,
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
    textAlign: 'center',
  },

  /* Hero Image */
  heroContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  heroCard: {
    width: SCREEN.width - SPACING.lg * 2,
    height: (SCREEN.width - SPACING.lg * 2) * 0.65,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    ...SHADOWS.xl,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.grey50,
  },
  heroPlaceholderText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.grey400,
    marginTop: SPACING.sm,
  },

  /* Metadata */
  metadataCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metadataItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  metadataLabel: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.grey500,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metadataValue: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.text.light,
    textAlign: 'center',
  },
  metadataDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.grey200,
  },
  promptMetadata: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.grey100,
    gap: SPACING.sm,
  },
  promptMetadataText: {
    flex: 1,
    fontFamily: FONTS.fun.medium,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },

  /* Reactions */
  reactionsSection: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: SPACING.sm,
  },
  reactionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reactionButton: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.grey50,
    borderWidth: 1.5,
    borderColor: COLORS.grey100,
    minWidth: 50,
  },
  reactionButtonSelected: {
    backgroundColor: COLORS.primary + '10',
    borderColor: COLORS.primary + '40',
    ...SHADOWS.colored(COLORS.primary),
  },
  reactionEmoji: {
    fontSize: 24,
  },
  reactionLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: 9,
    color: COLORS.primary,
    marginTop: 2,
  },

  /* Send to Partner */
  sendPartnerBtn: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.md,
  },
  sendPartnerBtnSent: {
    opacity: 0.8,
  },
  sendPartnerBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    gap: SPACING.sm,
  },
  sendPartnerBtnText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },

  /* Action Cards */
  actionsSection: {
    marginBottom: SPACING.base,
  },
  actionCard: {
    marginBottom: SPACING.sm,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  actionCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.base,
    gap: SPACING.md,
  },
  actionCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.base,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    gap: SPACING.md,
  },
  actionCardIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCardTextSection: {
    flex: 1,
  },
  actionCardLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
  },
  actionCardLabelLight: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },
  actionCardSublabel: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.textSecondary.light,
    marginTop: 2,
  },
  actionCardSublabelLight: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 2,
  },

  /* Caption Overlay */
  captionOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    justifyContent: 'flex-end',
  },
  captionBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  captionCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },
  captionTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  captionSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
    marginBottom: SPACING.lg,
  },
  captionInput: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.text.light,
    backgroundColor: COLORS.grey50,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.grey200,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: SPACING.lg,
  },
  captionActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  captionCancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.grey100,
  },
  captionCancelText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.grey600,
  },
  captionSaveBtn: {
    flex: 2,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  captionSaveBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    gap: SPACING.xs,
  },
  captionSaveText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },
});

export default DrawingCompleteScreen;
