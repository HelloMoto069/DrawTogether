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
import Animated, { FadeInDown } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import { fetchPublicGallery, selectPublicGalleryItems, likeGalleryItem } from '../../store/slices/gallerySlice';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';
import useTheme from '../../hooks/useTheme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - SPACING.xl * 2;

const PublicGalleryScreen = ({ navigation }) => {
  const { darkMode, colors } = useTheme();
  const dispatch = useDispatch();
  const publicItems = useSelector(selectPublicGalleryItems);
  const [refreshing, setRefreshing] = useState(false);
  const [likedItems, setLikedItems] = useState({});

  useEffect(() => {
    dispatch(fetchPublicGallery({ limit: 20 }));
  }, [dispatch]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    dispatch(fetchPublicGallery({ limit: 20 })).finally(() => setRefreshing(false));
  }, [dispatch]);

  const handleLike = (itemId) => {
    if (!likedItems[itemId]) {
      setLikedItems({ ...likedItems, [itemId]: true });
      dispatch(likeGalleryItem({ galleryItemId: itemId }));
    }
  };

  const renderItem = ({ item, index }) => (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.cardContent}>
          {item.caption ? (
            <Text style={[styles.cardCaption, { color: colors.text }]} numberOfLines={2}>{item.caption}</Text>
          ) : null}

          <View style={styles.cardFooter}>
            <View style={styles.coupleInfo}>
              <View style={styles.coupleAvatars}>
                <View style={[styles.miniAvatar, { backgroundColor: COLORS.purple, borderColor: colors.card }]}>
                  <Text style={styles.miniAvatarText}>🎨</Text>
                </View>
                <View style={[styles.miniAvatar, { backgroundColor: COLORS.pink, marginLeft: -8, borderColor: colors.card }]}>
                  <Text style={styles.miniAvatarText}>🖌️</Text>
                </View>
              </View>
              <Text style={[styles.coupleText, { color: colors.textSecondary }]}>Couple Art</Text>
            </View>

            <TouchableOpacity
              style={styles.likeButton}
              onPress={() => handleLike(item.id)}
              activeOpacity={0.7}>
              <Icon
                name={likedItems[item.id] ? 'heart' : 'heart-outline'}
                size={22}
                color={likedItems[item.id] ? COLORS.primary : colors.textSecondary}
              />
              <Text style={[styles.likeText, { color: colors.textSecondary }, likedItems[item.id] && styles.likeTextActive]}>
                {(item.communityLikes || 0) + (likedItems[item.id] ? 1 : 0)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.bg }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.card }]}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Community Gallery</Text>
        <View style={styles.headerSpacer} />
      </View>

      <FlatList
        data={publicItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🌍</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No public drawings yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Be the first to share your couple art!</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    paddingTop: 50,
    paddingBottom: SPACING.base,
    backgroundColor: COLORS.background.light,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  headerTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.text.light,
  },
  headerSpacer: {
    width: 40,
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 30,
    gap: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  cardImage: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 0.75,
  },
  cardContent: {
    padding: SPACING.base,
  },
  cardCaption: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.text.light,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coupleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  coupleAvatars: {
    flexDirection: 'row',
  },
  miniAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  miniAvatarText: {
    fontSize: 12,
  },
  coupleText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.grey600,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  likeText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.grey500,
  },
  likeTextActive: {
    color: COLORS.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: SPACING.huge * 2,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: SPACING.base,
  },
  emptyTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
  },
});

export default PublicGalleryScreen;
