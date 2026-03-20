import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import {
  selectUser,
  selectUserProfile,
  updateUserProfile,
} from '../../store/slices/authSlice';
import { selectCoupleData } from '../../store/slices/coupleSlice';
import Avatar from '../../components/common/Avatar';
import useTheme from '../../hooks/useTheme';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';

const EditProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { darkMode, colors } = useTheme();
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);

  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [avatarUri, setAvatarUri] = useState(userProfile?.avatar || null);
  const [coupleNickname, setCoupleNickname] = useState(coupleData?.coupleNickname || '');
  const [isSaving, setIsSaving] = useState(false);

  const handlePickImage = useCallback(() => {
    Alert.alert('Change Photo', 'Choose a source', [
      {
        text: 'Camera',
        onPress: () => {
          launchCamera(
            { mediaType: 'photo', maxWidth: 512, maxHeight: 512, quality: 0.8 },
            (response) => {
              if (!response.didCancel && !response.errorCode && response.assets?.[0]?.uri) {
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
            { mediaType: 'photo', maxWidth: 512, maxHeight: 512, quality: 0.8 },
            (response) => {
              if (!response.didCancel && !response.errorCode && response.assets?.[0]?.uri) {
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
      try {
        const fileName = `avatars/${user.uid}_${Date.now()}.jpg`;
        const reference = storage().ref(fileName);
        await reference.putFile(uri);
        return await reference.getDownloadURL();
      } catch (err) {
        console.warn('[EditProfile] Avatar upload failed:', err.message);
        return null;
      }
    },
    [user?.uid],
  );

  const handleSave = useCallback(async () => {
    if (!displayName.trim()) {
      Alert.alert('Error', 'Please enter your display name.');
      return;
    }

    setIsSaving(true);

    try {
      // Upload avatar if it's a local file
      let avatarUrl = avatarUri;
      if (avatarUri && !avatarUri.startsWith('http')) {
        avatarUrl = await uploadAvatar(avatarUri);
      }

      // Update user profile in Firestore
      const userRef = firestore().collection('users').doc(user.uid);
      await userRef.update({
        displayName: displayName.trim(),
        avatar: avatarUrl || null,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      // Update Redux
      dispatch(updateUserProfile({
        displayName: displayName.trim(),
        avatar: avatarUrl || null,
      }));

      // Update couple nickname if changed and couple exists
      if (coupleData?.id && coupleNickname.trim() !== (coupleData?.coupleNickname || '')) {
        await firestore().collection('couples').doc(coupleData.id).update({
          coupleNickname: coupleNickname.trim(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      }

      Alert.alert('Saved!', 'Your profile has been updated.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      console.warn('[EditProfile] Save failed:', err.message);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [displayName, avatarUri, coupleNickname, coupleData, user, dispatch, navigation, uploadAvatar]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar
        barStyle={darkMode ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />

      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.bg, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: colors.buttonBg }]}
          activeOpacity={0.7}>
          <Icon name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Edit Profile</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSaving}
          style={styles.saveButton}
          activeOpacity={0.7}>
          {isSaving ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Text style={styles.saveButtonText}>Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* Avatar Section */}
          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.avatarSection}>
            <Avatar
              uri={avatarUri}
              name={displayName}
              size={100}
              editable
              onPress={handlePickImage}
            />
            <TouchableOpacity onPress={handlePickImage} activeOpacity={0.7}>
              <Text style={[styles.changePhotoText, { color: COLORS.primary }]}>
                Change Photo
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Form Fields */}
          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.formSection}>

            {/* Display Name */}
            <View style={[styles.fieldCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Display Name</Text>
              <TextInput
                style={[styles.fieldInput, { color: colors.text, borderColor: colors.border }]}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Enter your name"
                placeholderTextColor={colors.placeholder}
                maxLength={30}
                autoCapitalize="words"
              />
            </View>

            {/* Couple Nickname */}
            {coupleData?.id && (
              <View style={[styles.fieldCard, { backgroundColor: colors.card }]}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Couple Nickname</Text>
                <TextInput
                  style={[styles.fieldInput, { color: colors.text, borderColor: colors.border }]}
                  value={coupleNickname}
                  onChangeText={setCoupleNickname}
                  placeholder="e.g. Bae & Boo"
                  placeholderTextColor={colors.placeholder}
                  maxLength={30}
                />
                <Text style={[styles.fieldHint, { color: colors.textSecondary }]}>
                  This name is shared with your partner
                </Text>
              </View>
            )}

            {/* Phone Number (read only) */}
            {user?.phoneNumber && (
              <View style={[styles.fieldCard, { backgroundColor: colors.card }]}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Phone Number</Text>
                <Text style={[styles.readOnlyText, { color: colors.text }]}>{user.phoneNumber}</Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 56 : StatusBar.currentHeight + 12,
    paddingBottom: 12,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  headerTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
  },
  saveButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  saveButtonText: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.md,
    color: COLORS.primary,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  changePhotoText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    marginTop: SPACING.xs,
  },
  formSection: {
    gap: SPACING.md,
  },
  fieldCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.sm,
  },
  fieldLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldInput: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: Platform.OS === 'ios' ? SPACING.sm : SPACING.xs,
  },
  fieldHint: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    marginTop: SPACING.xs,
  },
  readOnlyText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    paddingVertical: SPACING.xs,
  },
});

export default EditProfileScreen;
