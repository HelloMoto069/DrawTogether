import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import {
  selectUser,
  selectUserProfile,
  updateUserProfile,
  selectAuthLoading,
} from '../../store/slices/authSlice';
import Button from '../../components/common/Button';
import Avatar from '../../components/common/Avatar';
import {
  COLORS,
  FONTS,
  SIZES,
  SPACING,
  RADIUS,
  SHADOWS,
  SCREEN,
} from '../../theme';

/**
 * Generate a unique 6-digit alphanumeric pair code.
 * Uses uppercase letters and numbers, avoiding ambiguous characters (0/O, 1/I/L).
 */
const generatePairCode = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

const ProfileSetupScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const isLoading = useSelector(selectAuthLoading);

  const [displayName, setDisplayName] = useState(
    user?.displayName || userProfile?.displayName || '',
  );
  const [avatarUri, setAvatarUri] = useState(
    user?.photoURL || userProfile?.avatar || null,
  );
  const [partnerCode, setPartnerCode] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);

  const myPairCode = useMemo(() => generatePairCode(), []);

  const handlePickAvatar = useCallback(() => {
    Alert.alert('Profile Photo', 'Choose how to set your avatar', [
      {
        text: 'Camera',
        onPress: () => {
          launchCamera(
            {
              mediaType: 'photo',
              maxWidth: 512,
              maxHeight: 512,
              quality: 0.8,
            },
            (response) => {
              if (
                !response.didCancel &&
                !response.errorCode &&
                response.assets?.[0]?.uri
              ) {
                setAvatarUri(response.assets[0].uri);
              }
            },
          );
        },
      },
      {
        text: 'Gallery',
        onPress: () => {
          launchImageLibrary(
            {
              mediaType: 'photo',
              maxWidth: 512,
              maxHeight: 512,
              quality: 0.8,
            },
            (response) => {
              if (
                !response.didCancel &&
                !response.errorCode &&
                response.assets?.[0]?.uri
              ) {
                setAvatarUri(response.assets[0].uri);
              }
            },
          );
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, []);

  const uploadAvatar = useCallback(
    async (uri) => {
      if (!uri || uri.startsWith('http')) return uri;

      setIsUploading(true);
      try {
        const fileName = `avatars/${user.uid}_${Date.now()}.jpg`;
        const reference = storage().ref(fileName);
        await reference.putFile(uri);
        const downloadUrl = await reference.getDownloadURL();
        return downloadUrl;
      } catch (err) {
        console.warn('[ProfileSetup] Avatar upload failed:', err.message);
        return null;
      } finally {
        setIsUploading(false);
      }
    },
    [user?.uid],
  );

  const handleSaveProfile = useCallback(async () => {
    if (!displayName.trim()) {
      setError('Please enter your display name');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      let avatarUrl = avatarUri;
      if (avatarUri && !avatarUri.startsWith('http')) {
        avatarUrl = await uploadAvatar(avatarUri);
      }

      const profileData = {
        displayName: displayName.trim(),
        avatar: avatarUrl || null,
        pairCode: myPairCode,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      // If this is initial profile creation, add creation fields
      const userRef = firestore().collection('users').doc(user.uid);
      const userDoc = await userRef.get();

      if (!userDoc.exists) {
        profileData.createdAt = firestore.FieldValue.serverTimestamp();
        profileData.partnerId = null;
        profileData.coupleId = null;
        profileData.phoneNumber = user.phoneNumber || null;
        profileData.email = user.email || null;
        await userRef.set(profileData);
      } else {
        await userRef.update(profileData);
      }

      // Update Redux
      dispatch(
        updateUserProfile({
          displayName: displayName.trim(),
          avatar: avatarUrl,
          pairCode: myPairCode,
        }),
      );

      // If partner code was entered, navigate to pairing flow
      if (partnerCode.trim().length === 6) {
        navigation.replace('PairPartner', {
          partnerCode: partnerCode.trim().toUpperCase(),
        });
      } else {
        navigation.replace('MainTabs');
      }
    } catch (err) {
      console.warn('[ProfileSetup] Save failed:', err.message);
      setError('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [
    displayName,
    avatarUri,
    myPairCode,
    partnerCode,
    user,
    dispatch,
    navigation,
    uploadAvatar,
  ]);

  const handleSkip = useCallback(() => {
    if (!displayName.trim()) {
      setError('Please enter at least a display name');
      return;
    }
    // Save profile without partner code
    setPartnerCode('');
    handleSaveProfile();
  }, [displayName, handleSaveProfile]);

  return (
    <LinearGradient
      colors={[COLORS.background.light, '#FFF5F5', '#F5F0FF']}
      style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background.light}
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
            <Text style={styles.emoji}>🎨</Text>
            <Text style={styles.title}>Set Up Your Profile</Text>
            <Text style={styles.subtitle}>
              Let your partner know who they are drawing with
            </Text>
          </Animated.View>

          {/* Avatar Section */}
          <Animated.View
            entering={ZoomIn.delay(400).duration(500)}
            style={styles.avatarSection}>
            <Avatar
              uri={avatarUri}
              name={displayName || 'Me'}
              size={110}
              editable
              onPress={handlePickAvatar}
            />
            <TouchableOpacity
              style={styles.changePhotoButton}
              onPress={handlePickAvatar}>
              <Text style={styles.changePhotoText}>
                {avatarUri ? 'Change Photo' : 'Add Photo'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Display Name Input */}
          <Animated.View
            entering={FadeInDown.delay(500).duration(600)}
            style={styles.card}>
            <Text style={styles.cardTitle}>Display Name</Text>
            <View style={styles.inputContainer}>
              <Icon name="person-outline" size={20} color={COLORS.grey500} />
              <TextInput
                style={styles.input}
                placeholder="What should we call you?"
                placeholderTextColor={COLORS.grey400}
                value={displayName}
                onChangeText={(text) => {
                  setDisplayName(text);
                  if (error) setError(null);
                }}
                maxLength={24}
                autoCapitalize="words"
              />
            </View>
            <Text style={styles.charCount}>{displayName.length}/24</Text>
          </Animated.View>

          {/* Pair Code Section */}
          <Animated.View
            entering={FadeInDown.delay(600).duration(600)}
            style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon name="link-outline" size={20} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Your Pair Code</Text>
            </View>
            <Text style={styles.pairCodeDescription}>
              Share this code with your partner to connect
            </Text>
            <LinearGradient
              colors={COLORS.gradient.love}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.pairCodeContainer}>
              <Text style={styles.pairCodeText}>{myPairCode}</Text>
            </LinearGradient>
            <View style={styles.shareHint}>
              <Icon
                name="heart-outline"
                size={14}
                color={COLORS.textSecondary.light}
              />
              <Text style={styles.shareHintText}>
                Share this code with your partner
              </Text>
            </View>
          </Animated.View>

          {/* Partner Code Input */}
          <Animated.View
            entering={FadeInDown.delay(700).duration(600)}
            style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon name="people-outline" size={20} color={COLORS.secondary} />
              <Text style={styles.cardTitle}>Partner's Code</Text>
            </View>
            <Text style={styles.pairCodeDescription}>
              Enter your partner's 6-digit code to connect now
            </Text>
            <View style={styles.inputContainer}>
              <Icon name="keypad-outline" size={20} color={COLORS.grey500} />
              <TextInput
                style={styles.input}
                placeholder="Enter partner's code"
                placeholderTextColor={COLORS.grey400}
                value={partnerCode}
                onChangeText={(text) =>
                  setPartnerCode(text.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                }
                maxLength={6}
                autoCapitalize="characters"
              />
            </View>
          </Animated.View>

          {/* Error */}
          {error && (
            <Animated.View
              entering={FadeInDown.duration(300)}
              style={styles.errorContainer}>
              <Icon name="alert-circle" size={16} color={COLORS.error} />
              <Text style={styles.errorText}>{error}</Text>
            </Animated.View>
          )}

          {/* Actions */}
          <Animated.View
            entering={FadeInUp.delay(800).duration(600)}
            style={styles.actionsSection}>
            <Button
              title={
                isSaving || isUploading
                  ? 'Saving...'
                  : partnerCode.length === 6
                  ? 'Save & Pair'
                  : 'Save Profile'
              }
              onPress={handleSaveProfile}
              variant="primary"
              size="large"
              gradient
              fullWidth
              loading={isSaving || isUploading}
              disabled={!displayName.trim() || isSaving || isUploading}
              icon={
                partnerCode.length === 6
                  ? 'people-outline'
                  : 'checkmark-circle-outline'
              }
              style={styles.saveButton}
            />

            {partnerCode.length < 6 && (
              <TouchableOpacity
                style={styles.skipButton}
                onPress={() => navigation.replace('MainTabs')}
                disabled={!displayName.trim() || isSaving}>
                <Text style={styles.skipText}>Skip pairing for now</Text>
                <Icon
                  name="arrow-forward"
                  size={16}
                  color={COLORS.textSecondary.light}
                />
              </TouchableOpacity>
            )}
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
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  changePhotoButton: {
    marginTop: SPACING.sm,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.base,
  },
  changePhotoText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  cardTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  pairCodeDescription: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginBottom: SPACING.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grey50,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.grey200,
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    paddingVertical: Platform.OS === 'ios' ? SPACING.md : SPACING.sm,
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.text.light,
  },
  charCount: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: COLORS.grey400,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  pairCodeContainer: {
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.colored(COLORS.primary),
  },
  pairCodeText: {
    fontFamily: FONTS.heading.bold,
    fontSize: 36,
    color: COLORS.white,
    letterSpacing: 8,
  },
  shareHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },
  shareHintText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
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
  actionsSection: {
    marginTop: SPACING.sm,
  },
  saveButton: {
    marginBottom: SPACING.base,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
  },
  skipText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
  },
});

export default ProfileSetupScreen;
