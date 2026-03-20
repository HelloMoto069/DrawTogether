import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
  Platform,
  Alert,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  Layout,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectSettings,
  toggleDarkMode,
  updateNotificationSetting,
  setWallpaperUpdateFrequency,
  setDrawingQuality,
  toggleAutoSave,
  toggleHapticFeedback,
  toggleSoundEffects,
  toggleStrokeSmoothing,
  toggleShowPartnerCursor,
  setLanguage,
} from '../../store/slices/settingsSlice';
import { signOut, selectUserProfile, selectUser } from '../../store/slices/authSlice';
import {
  unpairCouple,
  selectCoupleData,
  selectPartnerProfile,
} from '../../store/slices/coupleSlice';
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

/**
 * Reusable toggle row component for settings switches.
 */
const ToggleRow = ({ icon, iconColor, label, description, value, onToggle, textColor, subTextColor }) => {
  return (
    <View style={styles.settingRow}>
      <View style={[styles.settingIcon, { backgroundColor: (iconColor || COLORS.primary) + '15' }]}>
        <Icon name={icon} size={18} color={iconColor || COLORS.primary} />
      </View>
      <View style={styles.settingTextContainer}>
        <Text style={[styles.settingLabel, textColor && { color: textColor }]}>{label}</Text>
        {description ? (
          <Text style={[styles.settingDescription, subTextColor && { color: subTextColor }]}>{description}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.grey300, true: COLORS.primary + '60' }}
        thumbColor={value ? COLORS.primary : COLORS.grey100}
        ios_backgroundColor={COLORS.grey300}
      />
    </View>
  );
};

/**
 * Reusable tappable row for navigation actions.
 */
const TapRow = ({ icon, iconColor, label, description, onPress, rightText, danger, textColor, subTextColor }) => {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={0.6}>
      <View
        style={[
          styles.settingIcon,
          { backgroundColor: (iconColor || COLORS.primary) + '15' },
          danger && { backgroundColor: COLORS.error + '15' },
        ]}>
        <Icon
          name={icon}
          size={18}
          color={danger ? COLORS.error : iconColor || COLORS.primary}
        />
      </View>
      <View style={styles.settingTextContainer}>
        <Text style={[styles.settingLabel, textColor && { color: textColor }, danger && { color: COLORS.error }]}>
          {label}
        </Text>
        {description ? (
          <Text style={[styles.settingDescription, subTextColor && { color: subTextColor }, danger && { color: COLORS.error + '99' }]}>
            {description}
          </Text>
        ) : null}
      </View>
      {rightText ? (
        <Text style={styles.settingRightText}>{rightText}</Text>
      ) : (
        <Icon
          name="chevron-forward"
          size={18}
          color={danger ? COLORS.error + '80' : COLORS.grey400}
        />
      )}
    </TouchableOpacity>
  );
};

/**
 * Radio option button used for quality and frequency selectors.
 */
const RadioOption = ({ label, selected, onPress, surfaceBg, borderColor, subTextColor }) => {
  return (
    <TouchableOpacity
      style={[styles.radioOption, surfaceBg && { backgroundColor: surfaceBg }, borderColor && { borderColor }, selected && styles.radioOptionSelected]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={[styles.radioCircle, selected && styles.radioCircleSelected]}>
        {selected && <View style={styles.radioCircleFill} />}
      </View>
      <Text style={[styles.radioLabel, subTextColor && { color: subTextColor }, selected && styles.radioLabelSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

/**
 * Dropdown selector row with expandable options.
 */
const DropdownRow = ({ icon, iconColor, label, description, options, value, onChange, textColor, subTextColor, surfaceBg, borderColor }) => {
  const [expanded, setExpanded] = useState(false);
  const selectedOption = options.find((o) => o.value === value);

  return (
    <View>
      <TouchableOpacity
        style={styles.settingRow}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.6}>
        <View style={[styles.settingIcon, { backgroundColor: (iconColor || COLORS.primary) + '15' }]}>
          <Icon name={icon} size={18} color={iconColor || COLORS.primary} />
        </View>
        <View style={styles.settingTextContainer}>
          <Text style={[styles.settingLabel, textColor && { color: textColor }]}>{label}</Text>
          {description ? (
            <Text style={[styles.settingDescription, subTextColor && { color: subTextColor }]}>{description}</Text>
          ) : null}
        </View>
        <View style={[styles.dropdownValue, surfaceBg && { backgroundColor: surfaceBg }, borderColor && { borderColor }]}>
          <Text style={[styles.dropdownValueText, textColor && { color: textColor }]}>{selectedOption?.label || value}</Text>
          <Icon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={COLORS.grey400}
          />
        </View>
      </TouchableOpacity>
      {expanded && (
        <Animated.View entering={FadeInDown.duration(200)} style={[styles.dropdownOptions, surfaceBg && { backgroundColor: surfaceBg }, borderColor && { borderColor }]}>
          {options.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.dropdownOptionItem,
                borderColor && { borderBottomColor: borderColor },
                value === option.value && styles.dropdownOptionItemSelected,
              ]}
              onPress={() => {
                onChange(option.value);
                setExpanded(false);
              }}
              activeOpacity={0.6}>
              <Text
                style={[
                  styles.dropdownOptionText,
                  textColor && { color: textColor },
                  value === option.value && styles.dropdownOptionTextSelected,
                ]}>
                {option.label}
              </Text>
              {value === option.value && (
                <Icon name="checkmark" size={18} color={COLORS.primary} />
              )}
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}
    </View>
  );
};

/**
 * Section card that groups related settings with a title.
 */
const SettingsSection = ({ title, icon, iconColor, children, delay, danger, cardBg, textColor, borderColor }) => {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(400)}
      style={[styles.sectionCard, cardBg && { backgroundColor: cardBg }, danger && styles.sectionCardDanger]}>
      <View style={styles.sectionHeader}>
        <View
          style={[
            styles.sectionIconCircle,
            { backgroundColor: (danger ? COLORS.error : iconColor || COLORS.primary) + '15' },
          ]}>
          <Icon
            name={icon}
            size={18}
            color={danger ? COLORS.error : iconColor || COLORS.primary}
          />
        </View>
        <Text style={[styles.sectionTitle, textColor && { color: textColor }, danger && { color: COLORS.error }]}>
          {title}
        </Text>
      </View>
      <View style={styles.sectionContent}>{children}</View>
    </Animated.View>
  );
};

const QUALITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const FREQUENCY_OPTIONS = [
  { value: 'realtime', label: 'Realtime' },
  { value: 'hourly', label: 'Hourly' },
  { value: 'manual', label: 'Manual' },
];

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ko', label: 'Korean' },
  { value: 'zh', label: 'Chinese' },
];

const SettingsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const settings = useSelector(selectSettings);
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);
  const partnerProfile = useSelector(selectPartnerProfile);

  const { darkMode, colors } = useTheme();
  const bg = colors.bg;
  const cardBg = colors.card;
  const textColor = colors.text;
  const subTextColor = colors.textSecondary;
  const borderColor = colors.border;
  const surfaceBg = colors.surface;

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleEditProfile = useCallback(() => {
    navigation.navigate('EditProfile');
  }, [navigation]);

  const handleToggleNotification = useCallback(
    (key) => {
      dispatch(updateNotificationSetting({ key, value: !settings[key] }));
    },
    [dispatch, settings],
  );

  const handleSignOut = useCallback(() => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => dispatch(signOut()),
        },
      ],
    );
  }, [dispatch]);

  const handleUnpair = useCallback(() => {
    Alert.alert(
      'Unpair from Partner',
      `Are you sure you want to unpair from ${partnerProfile?.displayName || 'your partner'}? This will remove your couple connection and reset your streak.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unpair',
          style: 'destructive',
          onPress: () => {
            if (coupleData?.id && user?.uid && userProfile?.partnerId) {
              dispatch(
                unpairCouple({
                  coupleId: coupleData.id,
                  myUserId: user.uid,
                  partnerId: userProfile.partnerId,
                }),
              );
            }
          },
        },
      ],
    );
  }, [dispatch, coupleData, user, userProfile, partnerProfile]);

  const handleDeleteAccount = useCallback(() => {
    Alert.alert(
      'Delete Account',
      'This action is permanent and cannot be undone. All your data, drawings, and connections will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: () => {
            // Would dispatch a deleteAccount thunk
            Alert.alert(
              'Contact Support',
              'To delete your account, please contact support@drawtogether.app',
            );
          },
        },
      ],
    );
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} backgroundColor={bg} />

      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: bg, borderBottomColor: borderColor }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: darkMode ? COLORS.grey800 : COLORS.white }]}
          onPress={handleGoBack}
          activeOpacity={0.7}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* Account Section */}
        <SettingsSection
          title="Account"
          icon="person-circle-outline"
          iconColor={COLORS.purple}
          delay={100}
          cardBg={cardBg} textColor={textColor} borderColor={borderColor}>
          <TapRow
            icon="person-outline"
            iconColor={COLORS.purple}
            label="Edit Profile"
            description="Update your display name and bio"
            onPress={handleEditProfile}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <TapRow
            icon="camera-outline"
            iconColor={COLORS.pink}
            label="Change Avatar"
            description="Update your profile picture"
            onPress={handleEditProfile}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <TapRow
            icon="text-outline"
            iconColor={COLORS.secondary}
            label="Update Display Name"
            description={userProfile?.displayName || 'Set your name'}
            onPress={handleEditProfile}
            textColor={textColor} subTextColor={subTextColor}
          />
        </SettingsSection>

        {/* Notifications Section */}
        <SettingsSection
          title="Notifications"
          icon="notifications-outline"
          iconColor={COLORS.orange}
          delay={200}
          cardBg={cardBg} textColor={textColor} borderColor={borderColor}>
          <ToggleRow
            icon="brush-outline"
            iconColor={COLORS.primary}
            label="Drawing Notifications"
            description="When your partner starts drawing"
            value={settings.drawingNotifications}
            onToggle={() => handleToggleNotification('drawingNotifications')}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="phone-portrait-outline"
            iconColor={COLORS.secondary}
            label="Wallpaper Notifications"
            description="New wallpaper updates"
            value={settings.wallpaperNotifications}
            onToggle={() => handleToggleNotification('wallpaperNotifications')}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="bulb-outline"
            iconColor={COLORS.accent}
            label="Daily Prompt"
            description="Get inspired with daily drawing ideas"
            value={settings.dailyPromptNotifications}
            onToggle={() => handleToggleNotification('dailyPromptNotifications')}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="flame-outline"
            iconColor={COLORS.orange}
            label="Streak Reminders"
            description="Dont lose your streak"
            value={settings.streakNotifications}
            onToggle={() => handleToggleNotification('streakNotifications')}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="people-outline"
            iconColor={COLORS.purple}
            label="Social Notifications"
            description="Likes, comments, and community"
            value={settings.socialNotifications}
            onToggle={() => handleToggleNotification('socialNotifications')}
            textColor={textColor} subTextColor={subTextColor}
          />
        </SettingsSection>

        {/* Drawing Section */}
        <SettingsSection
          title="Drawing"
          icon="brush-outline"
          iconColor={COLORS.primary}
          delay={300}
          cardBg={cardBg} textColor={textColor} borderColor={borderColor}>
          {/* Quality Radio */}
          <View style={styles.settingRow}>
            <View style={[styles.settingIcon, { backgroundColor: COLORS.info + '15' }]}>
              <Icon name="sparkles-outline" size={18} color={COLORS.info} />
            </View>
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingLabel, { color: textColor }]}>Drawing Quality</Text>
              <Text style={[styles.settingDescription, { color: subTextColor }]}>Higher quality uses more memory</Text>
            </View>
          </View>
          <View style={styles.radioGroup}>
            {QUALITY_OPTIONS.map((option) => (
              <RadioOption
                key={option.value}
                label={option.label}
                selected={settings.drawingQuality === option.value}
                onPress={() => dispatch(setDrawingQuality(option.value))}
                surfaceBg={surfaceBg} borderColor={borderColor} subTextColor={subTextColor}
              />
            ))}
          </View>
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="save-outline"
            iconColor={COLORS.success}
            label="Auto-Save"
            description="Automatically save drawings"
            value={settings.autoSaveDrawings}
            onToggle={() => dispatch(toggleAutoSave())}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="pulse-outline"
            iconColor={COLORS.secondary}
            label="Stroke Smoothing"
            description="Smooth out hand-drawn strokes"
            value={settings.strokeSmoothing}
            onToggle={() => dispatch(toggleStrokeSmoothing())}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="eye-outline"
            iconColor={COLORS.purple}
            label="Show Partner Cursor"
            description="See your partners cursor while drawing"
            value={settings.showPartnerCursor}
            onToggle={() => dispatch(toggleShowPartnerCursor())}
            textColor={textColor} subTextColor={subTextColor}
          />
        </SettingsSection>

        {/* Wallpaper Section */}
        <SettingsSection
          title="Wallpaper"
          icon="phone-portrait-outline"
          iconColor={COLORS.secondary}
          delay={400}
          cardBg={cardBg} textColor={textColor} borderColor={borderColor}>
          <DropdownRow
            icon="refresh-outline"
            iconColor={COLORS.secondary}
            label="Update Frequency"
            description="How often wallpapers sync"
            options={FREQUENCY_OPTIONS}
            value={settings.wallpaperUpdateFrequency}
            onChange={(value) => dispatch(setWallpaperUpdateFrequency(value))}
            textColor={textColor} subTextColor={subTextColor} surfaceBg={surfaceBg} borderColor={borderColor}
          />
        </SettingsSection>

        {/* App Section */}
        <SettingsSection
          title="App"
          icon="apps-outline"
          iconColor={COLORS.grey700}
          delay={500}
          cardBg={cardBg} textColor={textColor} borderColor={borderColor}>
          <ToggleRow
            icon="moon-outline"
            iconColor={COLORS.grey700}
            label="Dark Mode"
            description="Switch to dark theme"
            value={settings.darkMode}
            onToggle={() => dispatch(toggleDarkMode())}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <DropdownRow
            icon="language-outline"
            iconColor={COLORS.info}
            label="Language"
            description="App display language"
            options={LANGUAGE_OPTIONS}
            value={settings.language}
            onChange={(value) => dispatch(setLanguage(value))}
            textColor={textColor} subTextColor={subTextColor} surfaceBg={surfaceBg} borderColor={borderColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="phone-portrait-outline"
            iconColor={COLORS.orange}
            label="Haptic Feedback"
            description="Vibration on interactions"
            value={settings.hapticFeedback}
            onToggle={() => dispatch(toggleHapticFeedback())}
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <ToggleRow
            icon="volume-medium-outline"
            iconColor={COLORS.pink}
            label="Sound Effects"
            description="Play sounds for actions"
            value={settings.soundEffects}
            onToggle={() => dispatch(toggleSoundEffects())}
            textColor={textColor} subTextColor={subTextColor}
          />
        </SettingsSection>

        {/* Danger Zone */}
        <SettingsSection
          title="Danger Zone"
          icon="warning-outline"
          iconColor={COLORS.error}
          delay={600}
          danger
          cardBg={cardBg} textColor={textColor} borderColor={borderColor}>
          {coupleData && (
            <>
              <TapRow
                icon="heart-dislike-outline"
                label="Unpair from Partner"
                description={`Disconnect from ${partnerProfile?.displayName || 'your partner'}`}
                onPress={handleUnpair}
                danger
                textColor={textColor} subTextColor={subTextColor}
              />
              <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
            </>
          )}
          <TapRow
            icon="log-out-outline"
            label="Sign Out"
            description="Sign out of your account"
            onPress={handleSignOut}
            danger
            textColor={textColor} subTextColor={subTextColor}
          />
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
          <TapRow
            icon="trash-outline"
            label="Delete Account"
            description="Permanently delete your account and data"
            onPress={handleDeleteAccount}
            danger
            textColor={textColor} subTextColor={subTextColor}
          />
        </SettingsSection>

        {/* App Version */}
        <Animated.View entering={FadeInDown.delay(700).duration(400)} style={styles.versionContainer}>
          <Text style={[styles.versionText, darkMode && { color: COLORS.grey500 }]}>Draw Together v1.0.0</Text>
          <Text style={[styles.versionSubtext, darkMode && { color: COLORS.grey600 }]}>Made with love</Text>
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

  // Header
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

  // Section Card
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.base,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  sectionCardDanger: {
    borderWidth: 1,
    borderColor: COLORS.error + '20',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.base,
    paddingBottom: SPACING.sm,
  },
  sectionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
  },
  sectionContent: {
    paddingBottom: SPACING.xs,
  },

  // Setting Row
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    gap: SPACING.md,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTextContainer: {
    flex: 1,
  },
  settingLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.text.light,
  },
  settingDescription: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginTop: 2,
  },
  settingRightText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },

  // Row Divider
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.grey200,
    marginLeft: SPACING.base + 36 + SPACING.md,
  },

  // Radio Group
  radioGroup: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.md,
    marginLeft: 36 + SPACING.md,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.grey50,
    borderWidth: 1.5,
    borderColor: COLORS.grey200,
    gap: SPACING.xs,
  },
  radioOptionSelected: {
    backgroundColor: COLORS.primary + '10',
    borderColor: COLORS.primary,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.grey400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: COLORS.primary,
  },
  radioCircleFill: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  radioLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
  },
  radioLabelSelected: {
    color: COLORS.primary,
  },

  // Dropdown
  dropdownValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.grey50,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },
  dropdownValueText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.text.light,
  },
  dropdownOptions: {
    marginHorizontal: SPACING.base,
    marginBottom: SPACING.md,
    marginLeft: SPACING.base + 36 + SPACING.md,
    backgroundColor: COLORS.grey50,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.grey200,
  },
  dropdownOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.grey200,
  },
  dropdownOptionItemSelected: {
    backgroundColor: COLORS.primary + '08',
  },
  dropdownOptionText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.text.light,
  },
  dropdownOptionTextSelected: {
    fontFamily: FONTS.body.semiBold,
    color: COLORS.primary,
  },

  // Version
  versionContainer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.base,
  },
  versionText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.grey400,
  },
  versionSubtext: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.grey300,
    marginTop: SPACING.xs,
  },

  bottomSpacer: {
    height: 100,
  },
});

export default SettingsScreen;
