import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';
import useTheme from '../../hooks/useTheme';

const DailyPromptCard = ({ prompt, hoursRemaining, onDrawPress }) => {
  const { darkMode, colors } = useTheme();

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'funny': return 'happy-outline';
      case 'romantic': return 'heart-outline';
      case 'abstract': return 'color-palette-outline';
      case 'challenge': return 'trophy-outline';
      default: return 'brush-outline';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'funny': return COLORS.accent;
      case 'romantic': return COLORS.pink;
      case 'abstract': return COLORS.purple;
      case 'challenge': return COLORS.orange;
      default: return COLORS.secondary;
    }
  };

  const getDifficultyStars = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 1;
      case 'medium': return 2;
      case 'hard': return 3;
      default: return 1;
    }
  };

  if (!prompt) {
    return (
      <View style={[styles.container, styles.emptyContainer, { backgroundColor: colors.surface }]}>
        <Icon name="time-outline" size={24} color={colors.icon} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Loading today's prompt...</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={darkMode ? [colors.card, colors.card] : ['#FFF5F5', '#FFF0F5']}
      style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(prompt.category) + '20' }]}>
            <Icon
              name={getCategoryIcon(prompt.category)}
              size={14}
              color={getCategoryColor(prompt.category)}
            />
            <Text style={[styles.categoryText, { color: getCategoryColor(prompt.category) }]}>
              {prompt.category?.charAt(0).toUpperCase() + prompt.category?.slice(1)}
            </Text>
          </View>
          <View style={styles.difficultyContainer}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Icon
                key={i}
                name="star"
                size={12}
                color={i < getDifficultyStars(prompt.difficulty) ? COLORS.accent : COLORS.grey300}
              />
            ))}
          </View>
        </View>
        <View style={styles.timerContainer}>
          <Icon name="time-outline" size={14} color={COLORS.primary} />
          <Text style={styles.timerText}>{hoursRemaining?.formatted || ''}</Text>
        </View>
      </View>

      <Text style={[styles.promptLabel, { color: colors.textSecondary }]}>Today's Prompt</Text>
      <Text style={[styles.promptText, { color: colors.text }]}>{prompt.promptText || prompt.text}</Text>

      <TouchableOpacity onPress={onDrawPress} activeOpacity={0.8}>
        <LinearGradient
          colors={COLORS.gradient.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.drawButton}>
          <Icon name="brush" size={20} color={COLORS.white} />
          <Text style={styles.drawButtonText}>Draw Now</Text>
        </LinearGradient>
      </TouchableOpacity>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    ...SHADOWS.md,
  },
  emptyContainer: {
    backgroundColor: COLORS.grey100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    gap: SPACING.sm,
  },
  emptyText: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.grey500,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  categoryText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
  },
  difficultyContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timerText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.primary,
  },
  promptLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    marginBottom: SPACING.xs,
  },
  promptText: {
    fontFamily: FONTS.fun.bold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
    marginBottom: SPACING.base,
    lineHeight: 28,
  },
  drawButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.base,
    gap: SPACING.sm,
  },
  drawButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.white,
  },
});

export default DailyPromptCard;
