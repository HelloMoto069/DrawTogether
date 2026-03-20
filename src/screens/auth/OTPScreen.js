import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { verifyOTP, selectAuthLoading, selectAuthError, clearError } from '../../store/slices/authSlice';
import Button from '../../components/common/Button';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';
import { OTP_LENGTH, OTP_TIMEOUT } from '../../utils/constants';

const OTPScreen = ({ navigation, route }) => {
  const { phoneNumber, confirmation } = route.params;
  const dispatch = useDispatch();
  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(OTP_TIMEOUT);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleOtpChange = (value, index) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    dispatch(clearError());

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every((digit) => digit !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  const handleVerify = (code) => {
    dispatch(verifyOTP({ confirmation: confirmation.confirm ? confirmation : confirmation, code })).then(
      (result) => {
        if (result.meta.requestStatus === 'fulfilled') {
          navigation.replace('ProfileSetup');
        }
      },
    );
  };

  const handleResend = () => {
    setTimer(OTP_TIMEOUT);
    setCanResend(false);
    setOtp(Array(OTP_LENGTH).fill(''));
    inputRefs.current[0]?.focus();
  };

  const maskedPhone = phoneNumber.replace(/(\d{3})(\d+)(\d{2})/, '$1****$3');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background.light} />

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={24} color={COLORS.text.light} />
      </TouchableOpacity>

      <Animated.View entering={FadeInDown.delay(200)} style={styles.header}>
        <View style={styles.iconContainer}>
          <LinearGradient colors={COLORS.gradient.primary} style={styles.iconGradient}>
            <Icon name="chatbubble-ellipses" size={32} color={COLORS.white} />
          </LinearGradient>
        </View>
        <Text style={styles.title}>Verify OTP</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to{'\n'}
          <Text style={styles.phoneText}>{maskedPhone}</Text>
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400)} style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            style={[
              styles.otpInput,
              digit ? styles.otpInputFilled : {},
              error ? styles.otpInputError : {},
            ]}
            value={digit}
            onChangeText={(value) => handleOtpChange(value.replace(/[^0-9]/g, ''), index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            keyboardType="number-pad"
            maxLength={1}
            selectTextOnFocus
          />
        ))}
      </Animated.View>

      {error && (
        <Animated.View entering={FadeIn} style={styles.errorContainer}>
          <Icon name="alert-circle" size={16} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
        </Animated.View>
      )}

      <Button
        title="Verify"
        onPress={() => handleVerify(otp.join(''))}
        variant="primary"
        size="large"
        gradient
        fullWidth
        loading={isLoading}
        disabled={otp.some((d) => !d)}
        style={styles.verifyButton}
      />

      <View style={styles.resendContainer}>
        {canResend ? (
          <TouchableOpacity onPress={handleResend}>
            <Text style={styles.resendText}>
              Didn't receive? <Text style={styles.resendLink}>Resend OTP</Text>
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.timerText}>
            Resend code in <Text style={styles.timerValue}>{timer}s</Text>
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
    paddingHorizontal: SPACING.xl,
    paddingTop: 60,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
    marginBottom: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxxl,
  },
  iconContainer: {
    marginBottom: SPACING.lg,
  },
  iconGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FONTS.heading.bold,
    fontSize: 28,
    color: COLORS.text.light,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
    lineHeight: 22,
  },
  phoneText: {
    fontFamily: FONTS.body.semiBold,
    color: COLORS.text.light,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.grey200,
    backgroundColor: COLORS.white,
    textAlign: 'center',
    fontFamily: FONTS.heading.bold,
    fontSize: 24,
    color: COLORS.text.light,
    ...SHADOWS.sm,
  },
  otpInputFilled: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '08',
  },
  otpInputError: {
    borderColor: COLORS.error,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  errorText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.error,
  },
  verifyButton: {
    marginBottom: SPACING.xl,
  },
  resendContainer: {
    alignItems: 'center',
  },
  resendText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
  },
  resendLink: {
    color: COLORS.primary,
    fontFamily: FONTS.body.semiBold,
  },
  timerText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
  },
  timerValue: {
    color: COLORS.primary,
    fontFamily: FONTS.body.semiBold,
  },
});

export default OTPScreen;
