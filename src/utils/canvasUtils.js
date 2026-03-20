/**
 * Smooth a set of points using Catmull-Rom spline interpolation
 */
export const smoothPoints = (points, tension = 0.5) => {
  if (points.length < 3) return points;

  const smoothed = [points[0]];

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[Math.min(points.length - 1, i + 1)];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    for (let t = 0; t < 1; t += 0.1) {
      const t2 = t * t;
      const t3 = t2 * t;

      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);

      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);

      smoothed.push({ x, y });
    }
  }

  smoothed.push(points[points.length - 1]);
  return smoothed;
};

/**
 * Simplify points using Ramer-Douglas-Peucker algorithm
 */
export const simplifyPoints = (points, epsilon = 1.0) => {
  if (points.length < 3) return points;

  let maxDist = 0;
  let maxIndex = 0;
  const start = points[0];
  const end = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const dist = perpendicularDistance(points[i], start, end);
    if (dist > maxDist) {
      maxDist = dist;
      maxIndex = i;
    }
  }

  if (maxDist > epsilon) {
    const left = simplifyPoints(points.slice(0, maxIndex + 1), epsilon);
    const right = simplifyPoints(points.slice(maxIndex), epsilon);
    return [...left.slice(0, -1), ...right];
  }

  return [start, end];
};

const perpendicularDistance = (point, lineStart, lineEnd) => {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;

  if (dx === 0 && dy === 0) {
    return Math.sqrt(
      (point.x - lineStart.x) ** 2 + (point.y - lineStart.y) ** 2,
    );
  }

  const t = ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / (dx * dx + dy * dy);
  const clampedT = Math.max(0, Math.min(1, t));

  const projX = lineStart.x + clampedT * dx;
  const projY = lineStart.y + clampedT * dy;

  return Math.sqrt((point.x - projX) ** 2 + (point.y - projY) ** 2);
};

/**
 * Convert points array to SVG path string
 */
export const pointsToSVGPath = (points) => {
  if (points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y} L ${points[0].x} ${points[0].y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  if (points.length === 2) {
    path += ` L ${points[1].x} ${points[1].y}`;
    return path;
  }

  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    path += ` Q ${points[i].x} ${points[i].y} ${midX} ${midY}`;
  }

  const last = points[points.length - 1];
  path += ` L ${last.x} ${last.y}`;

  return path;
};

/**
 * Calculate distance between two points
 */
export const distance = (p1, p2) => {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
};

/**
 * Get midpoint between two points
 */
export const midpoint = (p1, p2) => ({
  x: (p1.x + p2.x) / 2,
  y: (p1.y + p2.y) / 2,
});

/**
 * Calculate brush pressure based on velocity
 */
export const calculatePressure = (points, index, minWidth, maxWidth) => {
  if (points.length < 2 || index === 0) return maxWidth;

  const prev = points[index - 1];
  const curr = points[index];
  const velocity = distance(prev, curr);
  const normalizedVelocity = Math.min(velocity / 50, 1);
  return maxWidth - normalizedVelocity * (maxWidth - minWidth);
};

/**
 * Batch points for network sync (every N milliseconds)
 */
export const createPointBatcher = (onBatch, intervalMs = 50) => {
  let batch = [];
  let timer = null;

  const flush = () => {
    if (batch.length > 0) {
      onBatch([...batch]);
      batch = [];
    }
  };

  const add = (point) => {
    batch.push(point);
    if (!timer) {
      timer = setInterval(() => {
        flush();
        if (batch.length === 0) {
          clearInterval(timer);
          timer = null;
        }
      }, intervalMs);
    }
  };

  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    flush();
  };

  return { add, stop, flush };
};

/**
 * Generate a Skia path from stroke data
 */
export const strokeToSkiaPath = (stroke) => {
  const { points } = stroke;
  if (!points || points.length === 0) return null;

  const smoothed = stroke.smoothing !== false ? smoothPoints(points) : points;
  return pointsToSVGPath(smoothed);
};

/**
 * Check if a point is inside canvas bounds
 */
export const isInBounds = (point, width, height) => {
  return point.x >= 0 && point.x <= width && point.y >= 0 && point.y <= height;
};

/**
 * Flood fill algorithm for fill bucket tool
 */
export const floodFill = (imageData, startX, startY, fillColor, tolerance = 30) => {
  const { width, height, data } = imageData;
  const startIdx = (startY * width + startX) * 4;
  const startR = data[startIdx];
  const startG = data[startIdx + 1];
  const startB = data[startIdx + 2];

  const fillR = parseInt(fillColor.slice(1, 3), 16);
  const fillG = parseInt(fillColor.slice(3, 5), 16);
  const fillB = parseInt(fillColor.slice(5, 7), 16);

  if (startR === fillR && startG === fillG && startB === fillB) return imageData;

  const stack = [[startX, startY]];
  const visited = new Set();

  while (stack.length > 0) {
    const [x, y] = stack.pop();
    const key = `${x},${y}`;

    if (visited.has(key)) continue;
    if (x < 0 || x >= width || y < 0 || y >= height) continue;

    const idx = (y * width + x) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];

    const diff = Math.abs(r - startR) + Math.abs(g - startG) + Math.abs(b - startB);
    if (diff > tolerance) continue;

    visited.add(key);
    data[idx] = fillR;
    data[idx + 1] = fillG;
    data[idx + 2] = fillB;
    data[idx + 3] = 255;

    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }

  return imageData;
};
