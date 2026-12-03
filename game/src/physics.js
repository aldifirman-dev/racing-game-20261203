import { PLAYER, TRACK } from './config.js';
import { projectToTrack, tangentAt } from './track.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export function accelerateCar(car, input, dt) {
  const throttle = input.throttle ? 1 : 0;
  const brake = input.brake ? 1 : 0;
  car.throttle = throttle;
  const forward = Math.cos(car.angle) * car.vx + Math.sin(car.angle) * car.vy;
  const drive = throttle ? PLAYER.acceleration * (1 - 0.28 * clamp(Math.max(0, forward) / PLAYER.maxSpeed, 0, 1)) : 0;
  const brakeForce = brake ? 48 : 0;
  const reverseForce = brake && forward < 1 ? -14 : 0;
  const handbrakeDrag = input.handbrake ? 5.2 : 0;
  const rollingDrag = forward * (0.14 + Math.abs(forward) * 0.001);
  const along = clamp(forward + (drive - brakeForce * Math.sign(forward || 1) + reverseForce - handbrakeDrag * Math.sign(forward) - rollingDrag) * dt, -13, PLAYER.maxSpeed);
  const side = -Math.sin(car.angle) * car.vx + Math.cos(car.angle) * car.vy;
  const steeringGrip = input.handbrake ? 2.0 : PLAYER.grip;
  const grip = Math.min(1, steeringGrip * dt);
  const lateral = side * (1 - grip);
  car.vx = Math.cos(car.angle) * along - Math.sin(car.angle) * lateral;
  car.vy = Math.sin(car.angle) * along + Math.cos(car.angle) * lateral;
  car.speed = Math.hypot(car.vx, car.vy);
  return { forward, side, throttle };
}

export function moveCar(car, input, dt, state) {
  const before = projectToTrack(car.x, car.y);
  const speedFactor = clamp(car.speed / 12, 0.12, 1);
  const steer = input.steer || 0;
  const reverse = (Math.cos(car.angle) * car.vx + Math.sin(car.angle) * car.vy) < -1;
  const turnDirection = reverse ? -1 : 1;
  car.angle += steer * PLAYER.steerRate * speedFactor * turnDirection * dt;
  const dynamics = accelerateCar(car, input, dt);
  const roadEdge = TRACK.roadWidth / 2;
  const barrier = roadEdge + 13;
  const onRoad = before.distance <= roadEdge;
  car.offRoad = onRoad ? 0 : Math.min(1, (before.distance - roadEdge) / 70);
  if (!onRoad) {
    const drag = 1 - Math.min(0.9, (0.45 + car.offRoad * 1.9) * dt);
    car.vx *= drag;
    car.vy *= drag;
  }
  car.x += car.vx * dt;
  car.y += car.vy * dt;

  const after = projectToTrack(car.x, car.y);
  if (after.distance > barrier) {
    const tangent = tangentAt(after.progress);
    const normalX = -tangent.y;
    const normalY = tangent.x;
    const side = (car.x - (car.x - normalX * after.lateral)) * normalX
      + (car.y - (car.y - normalY * after.lateral)) * normalY;
    const sign = Math.sign(after.lateral || side || 1);
    const edge = Math.sign(after.lateral || sign) * barrier;
    const centre = { x: car.x - normalX * after.lateral, y: car.y - normalY * after.lateral };
    car.x = centre.x + normalX * edge;
    car.y = centre.y + normalY * edge;
    car.vx *= -0.3;
    car.vy *= -0.3;
    car.speed *= 0.48;
    if (car.isPlayer) state.audioEvents.push('impact');
  }

  const facingX = Math.cos(car.angle) * car.speed;
  const facingY = Math.sin(car.angle) * car.speed;
  const drift = Math.hypot(car.vx - facingX, car.vy - facingY);
  car.skid = input.handbrake && car.speed > 13 ? 1 : Math.max(0, car.skid - dt * 1.7);
  if (car.skid > 0.15 && car.isPlayer && state.random() < 0.72) {
    state.tyreMarks.push({ x: car.x - Math.cos(car.angle) * 11, y: car.y - Math.sin(car.angle) * 11, angle: car.angle, life: 3.8, alpha: clamp(drift / 18, 0.15, 0.65) });
  }
  car.lastProgress = car.progress;
  car.progress = after.progress;
  return { oldProgress: before.progress, newProgress: after.progress, onTrack: after.distance <= roadEdge, drift };
}

export function settleCarVelocity(car, dt) {
  if (car.speed < 0.08) {
    car.speed = 0;
    car.vx = 0;
    car.vy = 0;
  }
  car.speed = Math.hypot(car.vx, car.vy);
  car.vx *= Math.max(0, 1 - dt * 0.035);
  car.vy *= Math.max(0, 1 - dt * 0.035);
}
