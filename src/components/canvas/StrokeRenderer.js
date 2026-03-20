import React, { useEffect, useRef, useMemo } from 'react';
import { Animated as RNAnimated } from 'react-native';
import {
  Path,
  Paint,
  Group,
  Skia,
} from '@shopify/react-native-skia';
import {
  smoothPoints,
  pointsToSVGPath,
} from '../../utils/canvasUtils';

/**
 * Tool paint configuration matching DrawingCanvas for consistency.
 */
const TOOL_PAINT = {
  brush: {
    strokeCap: 'round',
    strokeJoin: 'round',
    blendMode: 'srcOver',
    widthMultiplier: 1,
    opacityMultiplier: 1,
  },
  pencil: {
    strokeCap: 'round',
    strokeJoin: 'round',
    blendMode: 'srcOver',
    widthMultiplier: 0.5,
    opacityMultiplier: 0.85,
  },
  marker: {
    strokeCap: 'square',
    strokeJoin: 'bevel',
    blendMode: 'multiply',
    widthMultiplier: 2.5,
    opacityMultiplier: 0.5,
  },
  eraser: {
    strokeCap: 'round',
    strokeJoin: 'round',
    blendMode: 'clear',
    widthMultiplier: 2,
    opacityMultiplier: 1,
  },
};

/**
 * Build a Skia path from stroke data, applying smoothing for non-eraser tools.
 */
const buildSkiaPath = (stroke) => {
  if (!stroke || !stroke.points || stroke.points.length === 0) return null;

  const shouldSmooth = stroke.smoothing !== false && stroke.tool !== 'eraser';
  const points = shouldSmooth ? smoothPoints(stroke.points) : stroke.points;
  const svgString = pointsToSVGPath(points);

  try {
    return Skia.Path.MakeFromSVGString(svgString);
  } catch {
    return null;
  }
};

/**
 * Renders a single stroke with an optional entrance animation (fade-in
 * from transparent to full opacity over 300ms).
 */
const AnimatedStroke = React.memo(({ stroke, animated }) => {
  const opacityAnim = useRef(new RNAnimated.Value(animated ? 0 : 1)).current;

  useEffect(() => {
    if (animated) {
      RNAnimated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [animated, opacityAnim]);

  const path = useMemo(() => buildSkiaPath(stroke), [stroke]);

  const tool = stroke.tool || 'brush';
  const config = TOOL_PAINT[tool] || TOOL_PAINT.brush;

  const strokeWidth = (stroke.width || 5) * config.widthMultiplier;
  const baseOpacity = (stroke.opacity ?? 1) * config.opacityMultiplier;
  const color =
    tool === 'eraser'
      ? Skia.Color('white')
      : Skia.Color(stroke.color || '#000000');

  if (!path) return null;

  return (
    <Path path={path} style="stroke" strokeWidth={strokeWidth}>
      <Paint
        color={color}
        strokeWidth={strokeWidth}
        strokeCap={config.strokeCap}
        strokeJoin={config.strokeJoin}
        style="stroke"
        blendMode={config.blendMode}
        opacity={baseOpacity}
        antiAlias
      />
    </Path>
  );
});

AnimatedStroke.displayName = 'AnimatedStroke';

/**
 * StrokeRenderer - Renders an array of stroke objects as Skia paths.
 *
 * Designed to render partner strokes received from Firebase in real time.
 * When `animated` is true, newly added strokes fade in smoothly.
 *
 * This component must be rendered inside a Skia <Canvas> or <Group>.
 *
 * @param {object} props
 * @param {Array} props.strokes - Array of stroke objects (id, points, color, width, opacity, tool)
 * @param {boolean} props.animated - Whether to animate new incoming strokes
 */
const StrokeRenderer = ({ strokes = [], animated = true }) => {
  // Track which stroke IDs have already been rendered so we only animate
  // genuinely new arrivals.
  const renderedIdsRef = useRef(new Set());

  const renderedStrokes = useMemo(() => {
    return strokes.map((stroke) => {
      const strokeId = stroke.id || `sr_${Math.random().toString(36).slice(2, 9)}`;
      const isNew = !renderedIdsRef.current.has(strokeId);

      if (isNew) {
        renderedIdsRef.current.add(strokeId);
      }

      return (
        <AnimatedStroke
          key={strokeId}
          stroke={stroke}
          animated={animated && isNew}
        />
      );
    });
  }, [strokes, animated]);

  return <Group>{renderedStrokes}</Group>;
};

export default React.memo(StrokeRenderer);
