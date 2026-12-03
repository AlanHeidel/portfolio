const gridStep = 0.085;

function segment(x, y, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

function roundedBox(x, y, halfWidth, halfHeight, radius) {
  const dx = Math.abs(x) - halfWidth + radius;
  const dy = Math.abs(y) - halfHeight + radius;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - radius;
}

function lock(x, y) {
  const body = roundedBox(x, y - 0.34, 0.70, 0.48, 0.18) <= 0
    && roundedBox(x, y - 0.34, 0.51, 0.29, 0.08) >= 0;
  const arch = y <= -0.34 && Math.abs(Math.hypot(x, y + 0.34) - 0.40) < 0.10;
  const legs = y > -0.34 && y < -0.10 && Math.abs(Math.abs(x) - 0.40) < 0.10;
  const keyhole = Math.hypot(x, y - 0.28) < 0.09 || (Math.abs(x) < 0.04 && y > 0.28 && y < 0.53);
  return body || arch || legs || keyhole;
}

function cloudSilhouette(x, y) {
  return Math.min(
    roundedBox(x, y - 0.18, 0.82, 0.29, 0.25),
    Math.hypot(x + 0.45, y - 0.10) - 0.32,
    Math.hypot(x + 0.07, y + 0.16) - 0.47,
    Math.hypot(x - 0.43, y - 0.07) - 0.34
  ) <= 0;
}

function cloud(x, y) {
  return cloudSilhouette(x, y) && (
    !cloudSilhouette(x - 0.16, y) || !cloudSilhouette(x + 0.16, y)
    || !cloudSilhouette(x, y - 0.16) || !cloudSilhouette(x, y + 0.16)
  );
}

function code(x, y) {
  const left = segment(x, y, -0.43, -0.39, -0.82, 0) < 0.095
    || segment(x, y, -0.82, 0, -0.43, 0.39) < 0.095;
  const right = segment(x, y, 0.43, -0.39, 0.82, 0) < 0.095
    || segment(x, y, 0.82, 0, 0.43, 0.39) < 0.095;
  return left || right || segment(x, y, 0.23, -0.64, -0.23, 0.64) < 0.095;
}

function git(x, y) {
  const u = (x + y) * Math.SQRT1_2;
  const v = (y - x) * Math.SQRT1_2;
  const diamond = roundedBox(u, v, 0.64, 0.64, 0.12);
  const outline = diamond <= 0.015 && diamond >= -0.13;
  const branch = segment(x, y, -0.40, -0.40, 0.27, 0.19) < 0.066
    || segment(x, y, -0.13, -0.17, -0.13, 0.37) < 0.066;
  const nodes = Math.hypot(x + 0.13, y + 0.17) < 0.13
    || Math.hypot(x - 0.27, y - 0.19) < 0.13
    || Math.hypot(x + 0.13, y - 0.37) < 0.13;
  return outline || branch || nodes;
}

function sampleShape(mask) {
  const points = [];
  for (let row = -11; row <= 11; row += 1) {
    for (let column = -11; column <= 11; column += 1) {
      const x = column * gridStep;
      const y = row * gridStep;
      if (!mask(x, y)) continue;

      points.push([x, y, 0.15], [x, y, -0.15]);
      if (!mask(x + gridStep, y) || !mask(x, y + gridStep)) {
        points.push([x, y, 0]);
      }
    }
  }
  return points;
}

const shapes = [lock, cloud, code, git].map(sampleShape);
const particleCount = Math.max(...shapes.map((shape) => shape.length));

// Matching point counts let every particle travel to the next shape.
export const particleShapes = shapes.map((shape) =>
  Array.from({ length: particleCount }, (_, index) => shape[Math.floor(index * shape.length / particleCount)])
);
