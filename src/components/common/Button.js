import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  gradient = false,
  gradientColors,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const isDisabled = disabled || loading;

  const getButtonStyle = () => {
    const base = [styles.button, styles[`button_${size}`]];

    switch (variant) {
      case 'primary':
        base.push(styles.buttonPrimary);
        break;
      case 'secondary':
        base.push(styles.buttonSecondary);
        break;
      case 'outline':
        base.push(styles.buttonOutline);
        break;
      case 'ghost':
        base.push(styles.buttonGhost);
        break;
      case 'danger':
        base.push(styles.buttonDanger);
        break;
    }

    if (fullWidth) base.push(styles.fullWidth);
    if (isDisabled) base.push(styles.buttonDisabled);

    return base;
  };

  const getTextStyle = () => {
    const base = [styles.buttonText, styles[`text_${size}`]];

    switch (variant) {
      case 'primary':
      case 'danger':
        base.push(styles.textLight);
        break;
      case 'secondary':
        base.push(styles.textPrimary);
        break;
      case 'outline':
        base.push(styles.textPrimary);
        break;
      case 'ghost':
        base.push(styles.textGhost);
        break;
    }

    if (isDisabled) base.push(styles.textDisabled);

    return base;
  };

  const content = (
    <View style={styles.contentContainer}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? COLORS.primary : COLORS.white}
        />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <Icon
              name={icon}
              size={size === 'small' ? 16 : size === 'large' ? 24 : 20}
              color={variant === 'outline' || variant === 'ghost' ? COLORS.primary : COLORS.white}
              style={styles.iconLeft}
            />
          )}
          <Text style={[...getTextStyle(), textStyle]}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <Icon
              name={icon}
              size={size === 'small' ? 16 : size === 'large' ? 24 : 20}
              color={variant === 'outline' || variant === 'ghost' ? COLORS.primary : COLORS.white}
              style={styles.iconRight}
            />
          )}
        </>
      )}
    </View>
  );

  if (gradient && !isDisabled) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[fullWidth && styles.fullWidth, style]}>
        <LinearGradient
          colors={gradientColors || COLORS.gradient.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.button, styles[`button_${size}`], styles.gradientButton, fullWidth && styles.fullWidth]}>
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      style={[...getButtonStyle(), style]}>
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.base,
    ...SHADOWS.sm,
  },
  button_small: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.sm,
  },
  button_medium: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.base,
  },
  button_large: {
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.xxl,
    borderRadius: RADIUS.lg,
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.colored(COLORS.primary),
  },
  buttonSecondary: {
    backgroundColor: COLORS.primaryLight + '20',
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.primary,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonDanger: {
    backgroundColor: COLORS.error,
    ...SHADOWS.colored(COLORS.error),
  },
  buttonDisabled: {
    backgroundColor: COLORS.grey300,
    shadowOpacity: 0,
    elevation: 0,
    borderColor: COLORS.grey300,
  },
  gradientButton: {
    ...SHADOWS.md,
  },
  fullWidth: {
    width: '100%',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: FONTS.body.semiBold,
    textAlign: 'center',
  },
  text_small: {
    fontSize: SIZES.sm,
  },
  text_medium: {
    fontSize: SIZES.base,
  },
  text_large: {
    fontSize: SIZES.lg,
  },
  textLight: {
    color: COLORS.white,
  },
  textPrimary: {
    color: COLORS.primary,
  },
  textGhost: {
    color: COLORS.primary,
  },
  textDisabled: {
    color: COLORS.grey500,
  },
  iconLeft: {
    marginRight: SPACING.sm,
  },
  iconRight: {
    marginLeft: SPACING.sm,
  },
});

export default Button;
