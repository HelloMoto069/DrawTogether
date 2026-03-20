import React, { useCallback, useRef, useMemo, useState } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import {
  Canvas,
  Path,
  Paint,
  Skia,
  useCanvasRef,
  useTouchHandler,
  Group,
  ImageSVG,
} from '@shopify/react-native-skia';
import { COLORS, SHADOWS } from '../../theme';
import {
  smoothPoints,
  pointsToSVGPath,
  isInBounds,
  calculatePressure,
} from '../../utils/canvasUtils';

/**
 * Tool-specific paint configuration for each drawing instrument.
 */
const TOOL_CONFIG = {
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
 * Build a Skia SVG path string from a stroke object, optionally applying smoothing.
 */
const buildPathFromStroke = (stroke) => {
  if (!stroke || !stroke.points || stroke.points.length === 0) return null;

  const shouldSmooth = stroke.smoothing !== false && stroke.tool !== 'eraser';
  const points = shouldSmooth ? smoothPoints(stroke.points) : stroke.points;
  const svgPath = pointsToSVGPath(points);

  try {
    return Skia.Path.MakeFromSVGString(svgPath);
  } catch {
    return null;
  }
};

/**
 * Get the paint props for a given stroke based on its tool type.
 */
const getToolPaintProps = (stroke) => {
  const tool = stroke.tool || 'brush';
  const config = TOOL_CONFIG[tool] || TOOL_CONFIG.brush;

  return {
    color: tool === 'eraser' ? Skia.Color('white') : Skia.Color(stroke.color || '#000000'),
    strokeWidth: (stroke.width || 5) * config.widthMultiplier,
    opacity: (stroke.opacity ?? 1) * config.opacityMultiplier,
    strokeCap: config.strokeCap,
    strokeJoin: config.strokeJoin,
    blendMode: config.blendMode,
    style: 'stroke',
    antiAlias: true,
  };
};

/**
 * Renders a single stroke path with tool-appropriate paint settings.
 */
const StrokePath = React.memo(({ stroke }) => {
  const path = useMemo(() => buildPathFromStroke(stroke), [stroke]);
  const paintProps = useMemo(() => getToolPaintProps(stroke), [stroke]);

  if (!path) return null;

  return (
    <Path path={path} style="stroke" strokeWidth={paintProps.strokeWidth}>
      <Paint
        color={paintProps.color}
        strokeWidth={paintProps.strokeWidth}
        strokeCap={paintProps.strokeCap}
        strokeJoin={paintProps.strokeJoin}
        style="stroke"
        blendMode={paintProps.blendMode}
        opacity={paintProps.opacity}
        antiAlias
      />
    </Path>
  );
});

StrokePath.displayName = 'StrokePath';

/**
 * DrawingCanvas - Core Skia canvas component for the drawing experience.
 *
 * Renders both user strokes and partner strokes, handles touch input for
 * brush, pencil, marker, and eraser tools, and applies stroke smoothing.
 *
 * @param {object} props
 * @param {number} props.width - Canvas width in pixels
 * @param {number} props.height - Canvas height in pixels
 * @param {Array} props.strokes - Array of user stroke objects
 * @param {Array} props.partnerStrokes - Array of partner stroke objects
 * @param {string} props.currentTool - Active tool name (brush, pencil, marker, eraser)
 * @param {string} props.currentColor - Active hex color string
 * @param {number} props.brushSize - Current brush size in px
 * @param {number} props.brushOpacity - Current brush opacity (0-1)
 * @param {function} props.onStrokeStart - Called when a new stroke begins
 * @param {function} props.onStrokeUpdate - Called with new point during drawing
 * @param {function} props.onStrokeEnd - Called when the stroke ends
 * @param {boolean} props.editable - Whether drawing is allowed
 * @param {string} props.backgroundImage - Optional background image URI
 * @param {boolean} props.showPartnerCursor - Whether to show partner cursor
 */
const DrawingCanvas = ({
  width,
  height,
  strokes = [],
  partnerStrokes = [],
  currentTool = 'brush',
  currentColor = '#000000',
  brushSize = 5,
  brushOpacity = 1,
  onStrokeStart,
  onStrokeUpdate,
  onStrokeEnd,
  editable = true,
  backgroundImage,
  showPartnerCursor = true,
  transparent = false,
}) => {
  const canvasRef = useCanvasRef();
  const isDrawingRef = useRef(false);
  const currentPointsRef = useRef([]);
  const currentStrokeRef = useRef(null);
  const [currentStroke, setCurrentStroke] = useState(null);

  /**
   * Start a new stroke at the given touch point.
   */
  const handleTouchStart = useCallback(
    (touchInfo) => {
      if (!editable) return;

      const { x, y } = touchInfo;
      if (!isInBounds({ x, y }, width, height)) return;

      isDrawingRef.current = true;
      const point = { x, y, timestamp: Date.now() };
      currentPointsRef.current = [point];

      const toolConfig = TOOL_CONFIG[currentTool] || TOOL_CONFIG.brush;
      const strokeData = {
        id: `stroke_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        points: [point],
        color: currentTool === 'eraser' ? '#FFFFFF' : currentColor,
        width: brushSize * toolConfig.widthMultiplier,
        opacity: brushOpacity * toolConfig.opacityMultiplier,
        tool: currentTool,
        smoothing: currentTool !== 'eraser',
      };

      currentStrokeRef.current = strokeData;
      setCurrentStroke(strokeData);

      if (onStrokeStart) {
        onStrokeStart(point, {
          color: strokeData.color,
          width: strokeData.width,
          opacity: strokeData.opacity,
          tool: currentTool,
        });
      }
    },
    [editable, width, height, currentTool, currentColor, brushSize, brushOpacity, onStrokeStart],
  );

  /**
   * Continue the current stroke with a new point.
   */
  const handleTouchActive = useCallback(
    (touchInfo) => {
      if (!isDrawingRef.current || !editable) return;

      const { x, y } = touchInfo;
      if (!isInBounds({ x, y }, width, height)) return;

      const point = { x, y, timestamp: Date.now() };
      currentPointsRef.current.push(point);

      if (currentStrokeRef.current) {
        const updated = {
          ...currentStrokeRef.current,
          points: [...currentPointsRef.current],
        };
        currentStrokeRef.current = updated;
        setCurrentStroke(updated);
      }

      if (onStrokeUpdate) {
        onStrokeUpdate(point);
      }
    },
    [editable, width, height, onStrokeUpdate],
  );

  /**
   * Finish the current stroke.
   */
  const handleTouchEnd = useCallback(() => {
    if (!isDrawingRef.current) return;

    isDrawingRef.current = false;

    if (onStrokeEnd && currentStrokeRef.current) {
      onStrokeEnd(currentStrokeRef.current);
    }

    currentStrokeRef.current = null;
    currentPointsRef.current = [];
    setCurrentStroke(null);
  }, [onStrokeEnd]);

  const touchHandler = useTouchHandler(
    {
      onStart: handleTouchStart,
      onActive: handleTouchActive,
      onEnd: handleTouchEnd,
    },
    [handleTouchStart, handleTouchActive, handleTouchEnd],
  );

  /**
   * Memoized rendered user strokes.
   */
  const renderedUserStrokes = useMemo(
    () =>
      strokes.map((stroke) => (
        <StrokePath key={stroke.id || `u_${Math.random()}`} stroke={stroke} />
      )),
    [strokes],
  );

  /**
   * Memoized rendered partner strokes.
   */
  const renderedPartnerStrokes = useMemo(
    () =>
      partnerStrokes.map((stroke) => (
        <StrokePath key={stroke.id || `p_${Math.random()}`} stroke={stroke} />
      )),
    [partnerStrokes],
  );

  /**
   * Render the current in-progress stroke.
   */
  const renderedCurrentStroke = useMemo(() => {
    if (!currentStroke) return null;
    return <StrokePath stroke={currentStroke} />;
  }, [currentStroke]);

  return (
    <View style={[styles.container, { width, height }, transparent && { backgroundColor: 'transparent' }]}>
      {backgroundImage && (
        <Image
          source={{ uri: backgroundImage }}
          style={[styles.backgroundImage, { width, height }]}
          resizeMode="cover"
        />
      )}

      <Canvas ref={canvasRef} style={[styles.canvas, { width, height }]} onTouch={touchHandler}>
        {/* Partner strokes layer (behind user strokes) */}
        <Group opacity={0.85}>
          {renderedPartnerStrokes}
        </Group>

        {/* User strokes layer */}
        <Group>
          {renderedUserStrokes}
        </Group>

        {/* Current in-progress stroke */}
        <Group>
          {renderedCurrentStroke}
        </Group>
      </Canvas>

      {/* Transparent overlay when not editable */}
      {!editable && <View style={styles.disabledOverlay} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    borderRadius: 4,
    ...SHADOWS.sm,
  },
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  disabledOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
});

export default React.memo(DrawingCanvas);
