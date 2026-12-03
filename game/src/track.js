import { CHECKPOINTS, TAU, TRACK } from './config.js';

export function pointAt(progress) {
  const angle = progress * TAU - Math.PI / 2;
  return {
    x: TRACK.cx + Math.cos(angle) * TRACK.rx,
    y: TRACK.cy + Math.sin(angle) * TRACK.ry,
  };
}

export function tangentAt(progress) {
  const angle = progress * TAU - Math.PI / 2;
  const dx = -Math.sin(angle) * TRACK.rx;
  const dy = Math.cos(angle) * TRACK.ry;
  const length = Math.hypot(dx, dy) || 1;
  return { x: dx / length, y: dy / length, angle: Math.atan2(dy, dx) };
}

export function normalAt(progress) {
  const tangent = tangentAt(progress);
  return { x: -tangent.y, y: tangent.x };
}

export function positionAt(progress, lateral = 0) {
  const point = pointAt(progress);
  const normal = normalAt(progress);
  return { x: point.x + normal.x * lateral, y: point.y + normal.y * lateral };
}

export function projectToTrack(x, y) {
  let best = { progress: 0, distance: Infinity, lateral: 0 };
  const samples = 720;
  for (let i = 0; i < samples; i += 1) {
    const progress = i / samples;
    const point = pointAt(progress);
    const tangent = tangentAt(progress);
    const dx = x - point.x;
    const dy = y - point.y;
    const along = dx * tangent.x + dy * tangent.y;
    const lateral = dx * -tangent.y + dy * tangent.x;
    const distance = Math.hypot(dx - tangent.x * along, dy - tangent.y * along);
    if (distance < best.distance) best = { progress: ((progress + along / TRACK.length) % 1 + 1) % 1, distance, lateral };
  }
  return best;
}

export function checkpointPoint(progress) {
  return pointAt(progress);
}

export function drawCircuitPath(ctx, scale = 1, inset = 0) {
  ctx.beginPath();
  for (let i = 0; i <= 240; i += 1) {
    const p = i / 240;
    const point = positionAt(p, inset);
    if (i === 0) ctx.moveTo(point.x * scale, point.y * scale);
    else ctx.lineTo(point.x * scale, point.y * scale);
  }
  ctx.closePath();
}

export function isOnTrack(x, y) {
  return projectToTrack(x, y).distance <= TRACK.roadWidth / 2;
}

export function distanceBetweenProgress(a, b) {
  const delta = Math.abs(a - b) % 1;
  return Math.min(delta, 1 - delta);
}

export { CHECKPOINTS };
