import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';

const WallpaperPreview = ({ imageUrl, screenType = 'home', width = 200 }) => {
  const phoneRatio = 19.5 / 9;
  const phoneHeight = width * phoneRatio * 0.55;
  const borderRadius = width * 0.06;

  return (
    <View style={[styles.phoneFrame, { width, height: phoneHeight, borderRadius }]}>
      {/* Status bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusTime}>9:41</Text>
        <View style={styles.statusIcons}>
          <View style={styles.signalBar} />
          <View style={styles.signalBar} />
          <View style={styles.signalBar} />
          <View style={[styles.batteryIcon]} />
        </View>
      </View>

      {/* Wallpaper Image */}
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={[styles.wallpaperImage, { borderRadius: borderRadius - 2 }]}
          resizeMode="cover"
        />
      ) : (
        <LinearGradient
          colors={COLORS.gradient.night}
          style={[styles.wallpaperImage, { borderRadius: borderRadius - 2 }]}
        />
      )}

      {/* Lock screen elements */}
      {screenType === 'lock' && (
        <View style={styles.lockOverlay}>
          <Text style={styles.lockTime}>9:41</Text>
          <Text style={styles.lockDate}>Thursday, March 6</Text>
        </View>
      )}

      {/* Home screen app icons grid */}
      {screenType === 'home' && (
        <View style={styles.homeOverlay}>
          <View style={styles.appGrid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <View key={i} style={styles.appIcon} />
            ))}
          </View>
          <View style={styles.dock}>
            {Array.from({ length: 4 }).map((_, i) => (
              <View key={i} style={styles.dockIcon} />
            ))}
          </View>
        </View>
      )}

      {/* Notch */}
      <View style={styles.notch} />

      {/* Home indicator */}
      <View style={styles.homeIndicator} />
    </View>
  );
};

const styles = StyleSheet.create({
  phoneFrame: {
    backgroundColor: '#000',
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.xl,
    borderWidth: 3,
    borderColor: '#333',
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 6,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  statusTime: {
    fontFamily: FONTS.body.semiBold,
    fontSize: 8,
    color: COLORS.white,
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  signalBar: {
    width: 2,
    height: 5,
    backgroundColor: COLORS.white,
    borderRadius: 1,
  },
  batteryIcon: {
    width: 12,
    height: 6,
    borderRadius: 1,
    borderWidth: 1,
    borderColor: COLORS.white,
    marginLeft: 3,
  },
  wallpaperImage: {
    ...StyleSheet.absoluteFillObject,
  },
  lockOverlay: {
    position: 'absolute',
    top: '15%',
    alignSelf: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  lockTime: {
    fontFamily: FONTS.heading.bold,
    fontSize: 36,
    color: COLORS.white,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  lockDate: {
    fontFamily: FONTS.body.regular,
    fontSize: 8,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
  },
  homeOverlay: {
    position: 'absolute',
    top: '20%',
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingBottom: 16,
    zIndex: 5,
  },
  appGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  appIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  dock: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 6,
    marginHorizontal: 10,
    borderRadius: 12,
  },
  dockIcon: {
    width: 22,
    height: 22,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  notch: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 60,
    height: 14,
    backgroundColor: '#000',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    zIndex: 11,
  },
  homeIndicator: {
    position: 'absolute',
    bottom: 4,
    alignSelf: 'center',
    width: 50,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 2,
    zIndex: 11,
  },
});

export default WallpaperPreview;
