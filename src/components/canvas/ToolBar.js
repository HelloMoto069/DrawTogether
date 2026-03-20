import React, { useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS } from '../../theme';

/**
 * Tool definitions with icon mappings and display labels.
 * Each tool uses an Ionicons icon name.
 */
const TOOLS = [
  { id: 'brush', label: 'Brush', icon: 'brush-outline' },
  { id: 'pencil', label: 'Pencil', icon: 'pencil-outline' },
  { id: 'marker', label: 'Marker', icon: 'color-fill-outline' },
  { id: 'eraser', label: 'Eraser', icon: 'bandage-outline' },
  { id: 'fill', label: 'Fill', icon: 'color-palette-outline' },
  { id: 'shape', label: 'Shape', icon: 'shapes-outline' },
  { id: 'text', label: 'Text', icon: 'text-outline' },
  { id: 'sticker', label: 'Sticker', icon: 'happy-outline' },
];

/**
 * Individual tool button with animated active indicator.
 */
const ToolButton = React.memo(({ tool, isActive, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const underlineAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isActive ? 1.1 : 1,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.timing(underlineAnim, {
        toValue: isActive ? 1 : 0,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isActive, scaleAnim, underlineAnim]);

  const handlePress = useCallback(() => {
    // Tap bounce animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.85,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: isActive ? 1.1 : 1,
        friction: 4,
        tension: 150,
        useNativeDriver: true,
      }),
    ]).start();

    onPress(tool.id);
  }, [tool.id, onPress, scaleAnim, isActive]);

  const underlineWidth = underlineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '80%'],
  });

  const iconColor = isActive ? COLORS.primary : COLORS.grey600;
  const labelColor = isActive ? COLORS.primary : COLORS.grey500;
  const backgroundColor = isActive ? COLORS.primary + '12' : COLORS.transparent;

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={handlePress} style={styles.toolButtonOuter}>
      <Animated.View
        style={[
          styles.toolButton,
          { backgroundColor, transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Icon name={tool.icon} size={22} color={iconColor} />
        <Text
          style={[styles.toolLabel, { color: labelColor }]}
          numberOfLines={1}
        >
          {tool.label}
        </Text>

        {/* Active indicator underline */}
        <Animated.View
          style={[
            styles.activeIndicator,
            {
              width: underlineWidth,
              backgroundColor: COLORS.primary,
            },
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
});

ToolButton.displayName = 'ToolButton';

/**
 * ToolBar - Horizontal scrollable toolbar for selecting drawing tools.
 *
 * Displays a row of tools (brush, pencil, marker, eraser, fill, shape,
 * text, sticker) with animated highlighting for the active tool.
 *
 * @param {object} props
 * @param {string} props.activeTool - Currently selected tool id
 * @param {function} props.onToolSelect - Callback invoked with tool id on selection
 */
const ToolBar = ({ activeTool = 'brush', onToolSelect }) => {
  const scrollViewRef = useRef(null);

  const handleToolSelect = useCallback(
    (toolId) => {
      if (onToolSelect) {
        onToolSelect(toolId);
      }
    },
    [onToolSelect],
  );

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={false}
      >
        {TOOLS.map((tool) => (
          <ToolButton
            key={tool.id}
            tool={tool}
            isActive={activeTool === tool.id}
            onPress={handleToolSelect}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm,
    ...SHADOWS.md,
  },
  scrollContent: {
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
  },
  toolButtonOuter: {
    marginHorizontal: SPACING.xs,
  },
  toolButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    minWidth: 56,
    position: 'relative',
  },
  toolLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    marginTop: SPACING.xs,
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    borderRadius: 1.5,
    alignSelf: 'center',
  },
});

export default React.memo(ToolBar);
