import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Avatar from './Avatar';
import { formatLastSeen } from '../../utils/dateUtils';
import { COLORS, FONTS, SIZES, SPACING } from '../../theme';
import useTheme from '../../hooks/useTheme';

const PartnerStatus = ({ partner, isOnline, lastSeen, size = 'medium' }) => {
  const { darkMode, colors } = useTheme();

  const sizes = {
    small: { avatar: 32, name: SIZES.sm, status: SIZES.xs },
    medium: { avatar: 44, name: SIZES.md, status: SIZES.sm },
    large: { avatar: 56, name: SIZES.base, status: SIZES.md },
  };

  const s = sizes[size];

  return (
    <View style={styles.container}>
      <Avatar
        uri={partner?.avatar}
        name={partner?.displayName}
        size={s.avatar}
        showOnline
        isOnline={isOnline}
      />
      <View style={styles.info}>
        <Text style={[styles.name, { fontSize: s.name, color: colors.text }]} numberOfLines={1}>
          {partner?.displayName || 'Partner'}
        </Text>
        <Text style={[styles.status, { fontSize: s.status, color: colors.textSecondary }]}>
          {isOnline ? (
            <Text style={styles.onlineText}>Online now</Text>
          ) : (
            formatLastSeen(lastSeen)
          )}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  name: {
    fontFamily: FONTS.body.semiBold,
    color: COLORS.text.light,
  },
  status: {
    fontFamily: FONTS.body.regular,
    color: COLORS.textSecondary.light,
    marginTop: 2,
  },
  onlineText: {
    color: COLORS.success,
    fontFamily: FONTS.body.medium,
  },
});

export default PartnerStatus;
