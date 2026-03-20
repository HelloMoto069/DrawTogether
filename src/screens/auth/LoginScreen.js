import React, { useState } from 'react';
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
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import {
  signInWithPhone,
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  selectAuthLoading,
  selectAuthError,
  clearError,
} from '../../store/slices/authSlice';
import Button from '../../components/common/Button';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';

const COUNTRY_CODES = [
  { code: '+1', country: 'US', flag: '🇺🇸' },
  { code: '+91', country: 'IN', flag: '🇮🇳' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+61', country: 'AU', flag: '🇦🇺' },
  { code: '+81', country: 'JP', flag: '🇯🇵' },
  { code: '+49', country: 'DE', flag: '🇩🇪' },
  { code: '+33', country: 'FR', flag: '🇫🇷' },
  { code: '+55', country: 'BR', flag: '🇧🇷' },
  { code: '+86', country: 'CN', flag: '🇨🇳' },
  { code: '+82', country: 'KR', flag: '🇰🇷' },
];

const LoginScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  // Auth mode: 'phone' or 'email'
  const [authMode, setAuthMode] = useState('phone');
  const [isSignUp, setIsSignUp] = useState(false);

  // Phone state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[1]);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  // Email state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handlePhoneLogin = () => {
    if (phoneNumber.length < 10) return;
    dispatch(clearError());
    const fullNumber = `${selectedCountry.code}${phoneNumber}`;
    dispatch(signInWithPhone({ phoneNumber: fullNumber })).then((result) => {
      if (result.meta.requestStatus === 'fulfilled') {
        navigation.navigate('OTP', {
          phoneNumber: fullNumber,
          confirmation: result.payload,
        });
      }
    });
  };

  const handleEmailAuth = () => {
    if (!email || !password || password.length < 6) return;
    dispatch(clearError());

    if (isSignUp) {
      dispatch(signUpWithEmail({ email, password })).then((result) => {
        if (result.meta.requestStatus === 'fulfilled') {
          navigation.replace('ProfileSetup');
        }
      });
    } else {
      dispatch(signInWithEmail({ email, password })).then((result) => {
        if (result.meta.requestStatus === 'fulfilled') {
          // Existing user — AppNavigator handles routing
        }
      });
    }
  };

  const handleGoogleLogin = () => {
    dispatch(clearError());
    dispatch(signInWithGoogle()).then((result) => {
      if (result.meta.requestStatus === 'fulfilled') {
        if (result.payload.isNewUser) {
          navigation.replace('ProfileSetup');
        } else {
          navigation.replace('MainTabs');
        }
      }
    });
  };

  const switchAuthMode = (mode) => {
    dispatch(clearError());
    setAuthMode(mode);
  };

  return (
    <LinearGradient
      colors={[COLORS.background.light, '#FFF5F5']}
      style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background.light} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.headerSection}>
            <Text style={styles.logoEmoji}>🎨</Text>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to draw with your partner</Text>
          </Animated.View>

          {/* Tab Toggle: Phone | Email */}
          <Animated.View entering={FadeInDown.delay(300).duration(600)} style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, authMode === 'phone' && styles.tabActive]}
              onPress={() => switchAuthMode('phone')}>
              <Icon
                name="call-outline"
                size={18}
                color={authMode === 'phone' ? COLORS.white : COLORS.grey600}
              />
              <Text style={[styles.tabText, authMode === 'phone' && styles.tabTextActive]}>
                Phone
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, authMode === 'email' && styles.tabActive]}
              onPress={() => switchAuthMode('email')}>
              <Icon
                name="mail-outline"
                size={18}
                color={authMode === 'email' ? COLORS.white : COLORS.grey600}
              />
              <Text style={[styles.tabText, authMode === 'email' && styles.tabTextActive]}>
                Email
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.formSection}>

            {/* ─── PHONE FORM ─── */}
            {authMode === 'phone' && (
              <>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <View style={styles.phoneInputContainer}>
                  <TouchableOpacity
                    style={styles.countryCodeButton}
                    onPress={() => setShowCountryPicker(!showCountryPicker)}>
                    <Text style={styles.flagText}>{selectedCountry.flag}</Text>
                    <Text style={styles.codeText}>{selectedCountry.code}</Text>
                    <Icon name="chevron-down" size={16} color={COLORS.grey600} />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="Enter phone number"
                    placeholderTextColor={COLORS.grey400}
                    keyboardType="phone-pad"
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    maxLength={15}
                  />
                </View>

                {showCountryPicker && (
                  <View style={styles.countryPickerDropdown}>
                    {COUNTRY_CODES.map((item) => (
                      <TouchableOpacity
                        key={item.code}
                        style={styles.countryItem}
                        onPress={() => {
                          setSelectedCountry(item);
                          setShowCountryPicker(false);
                        }}>
                        <Text style={styles.countryItemFlag}>{item.flag}</Text>
                        <Text style={styles.countryItemText}>{item.country}</Text>
                        <Text style={styles.countryItemCode}>{item.code}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </>
            )}

            {/* ─── EMAIL FORM ─── */}
            {authMode === 'email' && (
              <>
                <Text style={styles.inputLabel}>Email Address</Text>
                <View style={styles.emailInputContainer}>
                  <Icon name="mail-outline" size={20} color={COLORS.grey500} style={styles.inputIcon} />
                  <TextInput
                    style={styles.emailInput}
                    placeholder="Enter your email"
                    placeholderTextColor={COLORS.grey400}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>

                <Text style={[styles.inputLabel, { marginTop: SPACING.base }]}>Password</Text>
                <View style={styles.emailInputContainer}>
                  <Icon name="lock-closed-outline" size={20} color={COLORS.grey500} style={styles.inputIcon} />
                  <TextInput
                    style={styles.emailInput}
                    placeholder={isSignUp ? 'Create password (min 6 chars)' : 'Enter your password'}
                    placeholderTextColor={COLORS.grey400}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                    <Icon
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={COLORS.grey500}
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* ─── ERROR ─── */}
            {error && (
              <View style={styles.errorContainer}>
                <Icon name="alert-circle" size={16} color={COLORS.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* ─── ACTION BUTTON ─── */}
            {authMode === 'phone' ? (
              <Button
                title="Continue with Phone"
                onPress={handlePhoneLogin}
                variant="primary"
                size="large"
                gradient
                fullWidth
                loading={isLoading}
                disabled={phoneNumber.length < 10}
                icon="call-outline"
                style={styles.loginButton}
              />
            ) : (
              <>
                <Button
                  title={isSignUp ? 'Create Account' : 'Sign In'}
                  onPress={handleEmailAuth}
                  variant="primary"
                  size="large"
                  gradient
                  fullWidth
                  loading={isLoading}
                  disabled={!email || password.length < 6}
                  icon={isSignUp ? 'person-add-outline' : 'log-in-outline'}
                  style={styles.loginButton}
                />
                <TouchableOpacity
                  style={styles.switchAuthButton}
                  onPress={() => {
                    setIsSignUp(!isSignUp);
                    dispatch(clearError());
                  }}>
                  <Text style={styles.switchAuthText}>
                    {isSignUp
                      ? 'Already have an account? '
                      : "Don't have an account? "}
                    <Text style={styles.switchAuthLink}>
                      {isSignUp ? 'Sign In' : 'Sign Up'}
                    </Text>
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* ─── DIVIDER ─── */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* ─── GOOGLE BUTTON ─── */}
            <TouchableOpacity
              style={styles.googleButton}
              onPress={handleGoogleLogin}
              activeOpacity={0.7}>
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(600).duration(600)} style={styles.footer}>
            <Text style={styles.termsText}>
              By continuing, you agree to our{' '}
              <Text style={styles.termsLink}>Terms of Service</Text>
              {' & '}
              <Text style={styles.termsLink}>Privacy Policy</Text>
            </Text>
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
    paddingTop: 80,
    paddingBottom: 30,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logoEmoji: {
    fontSize: 64,
    marginBottom: SPACING.base,
  },
  title: {
    fontFamily: FONTS.heading.bold,
    fontSize: 32,
    color: COLORS.text.light,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.textSecondary.light,
  },

  // ─── Tab Toggle ───
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.grey100,
    borderRadius: RADIUS.base,
    padding: 4,
    marginBottom: SPACING.xl,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    gap: 6,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.sm,
  },
  tabText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.grey600,
  },
  tabTextActive: {
    color: COLORS.white,
  },

  // ─── Form ───
  formSection: {
    flex: 1,
  },
  inputLabel: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.text.light,
    marginBottom: SPACING.sm,
  },

  // ─── Phone Input ───
  phoneInputContainer: {
    flexDirection: 'row',
    borderRadius: RADIUS.base,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.grey200,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    borderRightWidth: 1,
    borderRightColor: COLORS.grey200,
    gap: 4,
  },
  flagText: {
    fontSize: 20,
  },
  codeText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.text.light,
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base,
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.text.light,
  },
  countryPickerDropdown: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    marginTop: SPACING.sm,
    ...SHADOWS.md,
    maxHeight: 200,
    overflow: 'hidden',
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.grey100,
    gap: SPACING.sm,
  },
  countryItemFlag: {
    fontSize: 20,
  },
  countryItemText: {
    flex: 1,
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.text.light,
  },
  countryItemCode: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.md,
    color: COLORS.grey600,
  },

  // ─── Email Input ───
  emailInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.base,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.grey200,
    ...SHADOWS.sm,
  },
  inputIcon: {
    paddingLeft: SPACING.base,
  },
  emailInput: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.base,
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.text.light,
  },
  eyeButton: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base,
  },

  // ─── Shared ───
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.error + '10',
    borderRadius: RADIUS.sm,
  },
  errorText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.error,
    flex: 1,
  },
  loginButton: {
    marginTop: SPACING.xl,
  },
  switchAuthButton: {
    marginTop: SPACING.base,
    alignItems: 'center',
  },
  switchAuthText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.grey600,
  },
  switchAuthLink: {
    fontFamily: FONTS.body.semiBold,
    color: COLORS.primary,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.grey200,
  },
  dividerText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.grey500,
    marginHorizontal: SPACING.base,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.base,
    paddingVertical: SPACING.base,
    borderWidth: 1.5,
    borderColor: COLORS.grey200,
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  googleIcon: {
    fontFamily: FONTS.heading.bold,
    fontSize: 22,
    color: '#4285F4',
  },
  googleButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
  },
  footer: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.base,
  },
  termsText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.grey500,
    textAlign: 'center',
    lineHeight: 20,
  },
  termsLink: {
    color: COLORS.primary,
    fontFamily: FONTS.body.medium,
  },
});

export default LoginScreen;
