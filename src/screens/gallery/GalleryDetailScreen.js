import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  TextInput,
  Alert,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch } from 'react-redux';
import { likeGalleryItem, deleteGalleryItem } from '../../store/slices/gallerySlice';
import { formatDate, formatTime } from '../../utils/dateUtils';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';
import useTheme from '../../hooks/useTheme';

const { width } = Dimensions.get('window');

const GalleryDetailScreen = ({ navigation, route }) => {
  const { darkMode, colors } = useTheme();
  const { item } = route.params;
  const dispatch = useDispatch();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(item.communityLikes || 0);

  const handleLike = () => {
    if (!liked) {
      setLiked(true);
      setLikeCount((c) => c + 1);
      dispatch(likeGalleryItem({ galleryItemId: item.id }));
    }
  };

  const handleShare = async () => {
    try {
      const Share = require('react-native-share').default;
      await Share.open({
        title: 'Draw Together Creation',
        message: 'Check out our couple drawing! Made with Draw Together',
        url: item.imageUrl,
        type: 'image/png',
      });
    } catch (err) {
      // User cancelled share
    }
  };

  const handleSetWallpaper = () => {
    navigation.navigate('WallpaperPreview', { imageUrl: item.imageUrl });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Drawing',
      'Are you sure you want to delete this drawing? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            dispatch(deleteGalleryItem({ galleryItemId: item.id }));
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.bg} />

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Hero Image */}
        <Animated.View entering={FadeIn.duration(500)}>
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['rgba(0,0,0,0.4)', 'transparent', 'transparent', 'rgba(0,0,0,0.3)']}
              style={styles.imageOverlay}
            />

            {/* Header Buttons */}
            <View style={styles.headerButtons}>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => navigation.goBack()}>
                <Icon name="arrow-back" size={22} color={COLORS.white} />
              </TouchableOpacity>
              <View style={styles.headerRight}>
                <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
                  <Icon name="share-outline" size={22} color={COLORS.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerButton} onPress={handleDelete}>
                  <Icon name="trash-outline" size={22} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Content */}
        <View style={styles.content}>
          {/* Like & Stats Row */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.interactionRow}>
            <TouchableOpacity
              style={styles.likeButton}
              onPress={handleLike}
              activeOpacity={0.7}>
              <Icon
                name={liked ? 'heart' : 'heart-outline'}
                size={28}
                color={liked ? COLORS.primary : colors.text}
              />
              <Text style={[styles.likeCount, { color: colors.text }, liked && styles.likeCountActive]}>
                {likeCount}
              </Text>
            </TouchableOpacity>
            <View style={styles.statsRight}>
              {item.isPublic && (
                <View style={styles.publicBadge}>
                  <Icon name="globe-outline" size={14} color={COLORS.secondary} />
                  <Text style={styles.publicText}>Public</Text>
                </View>
              )}
            </View>
          </Animated.View>

          {/* Caption */}
          {item.caption ? (
            <Animated.View entering={FadeInDown.delay(300)}>
              <Text style={[styles.caption, { color: colors.text }]}>{item.caption}</Text>
            </Animated.View>
          ) : null}

          {/* Metadata */}
          <Animated.View entering={FadeInDown.delay(400)} style={[styles.metadataCard, { backgroundColor: colors.card }]}>
            <View style={styles.metaRow}>
              <Icon name="calendar-outline" size={18} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {formatDate(item.sharedAt)} at {formatTime(item.sharedAt)}
              </Text>
            </View>
            {item.tags && item.tags.length > 0 && (
              <View style={styles.tagsRow}>
                <Icon name="pricetag-outline" size={18} color={colors.textSecondary} />
                <View style={styles.tagsContainer}>
                  {item.tags.map((tag, i) => (
                    <View key={i} style={styles.tag}>
                      <Text style={styles.tagText}>#{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </Animated.View>

          {/* Actions */}
          <Animated.View entering={FadeInUp.delay(500)} style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionCard} onPress={handleSetWallpaper}>
              <LinearGradient
                colors={COLORS.gradient.secondary}
                style={styles.actionGradient}>
                <Icon name="phone-portrait-outline" size={24} color={COLORS.white} />
                <Text style={styles.actionText}>Set as Wallpaper</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={handleShare}>
              <LinearGradient
                colors={COLORS.gradient.ocean}
                style={styles.actionGradient}>
                <Icon name="share-social-outline" size={24} color={COLORS.white} />
                <Text style={styles.actionText}>Share</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <LinearGradient
                colors={COLORS.gradient.love}
                style={styles.actionGradient}>
                <Icon name="download-outline" size={24} color={COLORS.white} />
                <Text style={styles.actionText}>Download</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('ModeSelection')}>
              <LinearGradient
                colors={['#FFE66D', '#FF9F43']}
                style={styles.actionGradient}>
                <Icon name="brush-outline" size={24} color={COLORS.white} />
                <Text style={styles.actionText}>Draw Again</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
  },
  imageContainer: {
    width: width,
    height: width,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  headerButtons: {
    position: 'absolute',
    top: 50,
    left: SPACING.base,
    right: SPACING.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  content: {
    padding: SPACING.xl,
  },
  interactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  likeCount: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
  },
  likeCountActive: {
    color: COLORS.primary,
  },
  statsRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  publicBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.secondary + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  publicText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.secondary,
  },
  caption: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.text.light,
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  metadataCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.base,
    padding: SPACING.base,
    gap: SPACING.md,
    marginBottom: SPACING.xl,
    ...SHADOWS.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  metaText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.grey600,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    flex: 1,
  },
  tag: {
    backgroundColor: COLORS.primary + '12',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  tagText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.primary,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  actionCard: {
    width: (width - SPACING.xl * 2 - SPACING.md) / 2,
    borderRadius: RADIUS.base,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  actionGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  actionText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.white,
  },
});

export default GalleryDetailScreen;
