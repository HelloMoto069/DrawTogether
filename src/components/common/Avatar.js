import React from 'react';
import { View, Image, Text, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SIZES, RADIUS, SHADOWS } from '../../theme';

const Avatar = ({
  uri,
  name,
  size = 48,
  showOnline = false,
  isOnline = false,
  onPress,
  editable = false,
  style,
}) => {
  const getInitials = (displayName) => {
    if (!displayName) return '?';
    return displayName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  const onlineIndicatorSize = Math.max(size * 0.25, 10);

  const content = uri ? (
    <Image
      source={{ uri }}
      style={[containerStyle, styles.image]}
      resizeMode="cover"
    />
  ) : (
    <LinearGradient
      colors={COLORS.gradient.love}
      style={[containerStyle, styles.placeholder]}>
      <Text style={[styles.initials, { fontSize: size * 0.35 }]}>
        {getInitials(name)}
      </Text>
    </LinearGradient>
  );

  const wrapper = (
    <View style={[styles.container, containerStyle, style]}>
      {content}
      {showOnline && (
        <View
          style={[
            styles.onlineIndicator,
            {
              width: onlineIndicatorSize,
              height: onlineIndicatorSize,
              borderRadius: onlineIndicatorSize / 2,
              backgroundColor: isOnline ? COLORS.success : COLORS.grey400,
              borderWidth: size > 40 ? 2 : 1.5,
            },
          ]}
        />
      )}
      {editable && (
        <View style={[styles.editBadge, { bottom: 0, right: 0 }]}>
          <Icon name="camera" size={size * 0.25} color={COLORS.white} />
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {wrapper}
      </TouchableOpacity>
    );
  }

  return wrapper;
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    ...SHADOWS.sm,
  },
  image: {
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  initials: {
    color: COLORS.white,
    fontFamily: FONTS.heading.bold,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderColor: COLORS.white,
  },
  editBadge: {
    position: 'absolute',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    padding: 4,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
});

export default Avatar;
