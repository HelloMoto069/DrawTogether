import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { formatDate } from '../../utils/dateUtils';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';

const WallpaperCard = ({ wallpaper, onPress, onOverlayPress }) => {
  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.8}
      onPress={() => onPress?.(wallpaper)}>
      <Image
        source={{ uri: wallpaper.imageUrl }}
        style={styles.image}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.7)']}
        style={styles.overlay}>
        <View style={styles.footer}>
          <View style={styles.meta}>
            <Text style={styles.dateText}>{formatDate(wallpaper.createdAt)}</Text>
            {wallpaper.overlayDrawings?.length > 0 && (
              <View style={styles.overlayBadge}>
                <Icon name="layers-outline" size={12} color={COLORS.white} />
                <Text style={styles.overlayCount}>{wallpaper.overlayDrawings.length}</Text>
              </View>
            )}
          </View>
          {wallpaper.isActive && (
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>Active</Text>
            </View>
          )}
        </View>
      </LinearGradient>

      {onOverlayPress && (
        <TouchableOpacity
          style={styles.drawButton}
          onPress={() => onOverlayPress(wallpaper)}
          activeOpacity={0.7}>
          <Icon name="brush-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.base,
    overflow: 'hidden',
    ...SHADOWS.md,
    backgroundColor: COLORS.grey200,
  },
  image: {
    width: '100%',
    aspectRatio: 9 / 16,
    maxHeight: 200,
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  meta: {
    gap: 4,
  },
  dateText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  overlayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  overlayCount: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.white,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success + '40',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  activeText: {
    fontFamily: FONTS.body.medium,
    fontSize: 10,
    color: COLORS.white,
  },
  drawButton: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary + 'CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default WallpaperCard;
