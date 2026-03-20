import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  Dimensions,
} from 'react-native';
import Animated, { FadeInDown, FadeIn, Layout } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import { fetchGalleryItems, selectGalleryItems, selectGalleryLoading, setFilter } from '../../store/slices/gallerySlice';
import { selectUserProfile } from '../../store/slices/authSlice';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';
import useTheme from '../../hooks/useTheme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - SPACING.xl * 2 - SPACING.md) / 2;

const FILTERS = [
  { id: 'all', label: 'All', icon: 'grid-outline' },
  { id: 'drawings', label: 'Drawings', icon: 'brush-outline' },
  { id: 'wallpapers', label: 'Wallpapers', icon: 'phone-portrait-outline' },
  { id: 'favorites', label: 'Favorites', icon: 'heart-outline' },
];

const GalleryScreen = ({ navigation }) => {
  const { darkMode, colors } = useTheme();
  const dispatch = useDispatch();
  const galleryItems = useSelector(selectGalleryItems);
  const isLoading = useSelector(selectGalleryLoading);
  const userProfile = useSelector(selectUserProfile);

  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (userProfile?.coupleId) {
      dispatch(fetchGalleryItems({ coupleId: userProfile.coupleId }));
    }
  }, [dispatch, userProfile?.coupleId]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (userProfile?.coupleId) {
      dispatch(fetchGalleryItems({ coupleId: userProfile.coupleId })).finally(() =>
        setRefreshing(false),
      );
    }
  }, [dispatch, userProfile?.coupleId]);

  const handleFilterPress = (filterId) => {
    setActiveFilter(filterId);
    dispatch(setFilter(filterId));
  };

  const renderFilterChip = ({ item }) => {
    const isActive = item.id === activeFilter;
    return (
      <TouchableOpacity
        onPress={() => handleFilterPress(item.id)}
        activeOpacity={0.7}>
        {isActive ? (
          <LinearGradient
            colors={COLORS.gradient.primary}
            style={styles.filterChip}>
            <Icon name={item.icon} size={16} color={COLORS.white} />
            <Text style={[styles.filterChipText, styles.filterChipTextActive]}>
              {item.label}
            </Text>
          </LinearGradient>
        ) : (
          <View style={[styles.filterChip, styles.filterChipInactive, { backgroundColor: colors.card }]}>
            <Icon name={item.icon} size={16} color={colors.textSecondary} />
            <Text style={[styles.filterChipText, { color: colors.textSecondary }]}>{item.label}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderGalleryItem = ({ item, index }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 100).duration(400)}
      layout={Layout.springify()}>
      <TouchableOpacity
        style={[styles.galleryCard, { backgroundColor: colors.border }]}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('GalleryDetail', { item })}>
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.galleryImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.6)']}
          style={styles.galleryOverlay}>
          <View style={styles.galleryCardFooter}>
            {item.caption ? (
              <Text style={styles.galleryCaption} numberOfLines={1}>
                {item.caption}
              </Text>
            ) : null}
            <View style={styles.galleryCardMeta}>
              <View style={styles.likeContainer}>
                <Icon name="heart" size={12} color={COLORS.primary} />
                <Text style={styles.likeCount}>{item.communityLikes || 0}</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
        {item.isPublic && (
          <View style={styles.publicBadge}>
            <Icon name="globe-outline" size={10} color={COLORS.white} />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>🎨</Text>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No Drawings Yet</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        Start drawing with your partner to fill your gallery
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => navigation.navigate('Draw')}>
        <LinearGradient colors={COLORS.gradient.primary} style={styles.emptyButtonGradient}>
          <Icon name="brush" size={20} color={COLORS.white} />
          <Text style={styles.emptyButtonText}>Start Drawing</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Gallery</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.headerIconButton, { backgroundColor: colors.card }]}
            onPress={() => navigation.navigate('PublicGallery')}>
            <Icon name="globe-outline" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={FILTERS}
        renderItem={renderFilterChip}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      />

      <View style={styles.statsRow}>
        <Text style={[styles.statsText, { color: colors.textSecondary }]}>
          {galleryItems.length} {galleryItems.length === 1 ? 'creation' : 'creations'}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <FlatList
        data={galleryItems}
        renderItem={renderGalleryItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
  },
  headerContainer: {
    paddingTop: SPACING.base,
    marginBottom: SPACING.base,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.base,
  },
  headerTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: 28,
    color: COLORS.text.light,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  filterContainer: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.sm,
    marginBottom: SPACING.base,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  filterChipInactive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.sm,
  },
  filterChipText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.grey600,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  statsRow: {
    paddingHorizontal: SPACING.xl,
  },
  statsText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 100,
  },
  columnWrapper: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  galleryCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.3,
    borderRadius: RADIUS.base,
    overflow: 'hidden',
    backgroundColor: COLORS.grey200,
    ...SHADOWS.md,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 30,
    paddingBottom: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  galleryCardFooter: {},
  galleryCaption: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.white,
    marginBottom: 4,
  },
  galleryCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  likeCount: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.white,
  },
  publicBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: SPACING.huge,
    paddingHorizontal: SPACING.xxl,
  },
  emptyEmoji: {
    fontSize: 80,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontFamily: FONTS.heading.bold,
    fontSize: SIZES.xxl,
    color: COLORS.text.light,
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.base,
    color: COLORS.textSecondary.light,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 22,
  },
  emptyButton: {
    borderRadius: RADIUS.base,
    overflow: 'hidden',
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.sm,
  },
  emptyButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },
});

export default GalleryScreen;
