import { RIVALS } from './config.js';
import { positionAt, tangentAt } from './track.js';

const wrapAngle = (angle) => ((angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

export function updateRival(car, dt, elapsed, random) {
  const spec = RIVALS.find((rival) => rival.id === car.id);
  const rhythm = Math.sin(elapsed * (0.57 + spec.wobble * 13) + car.number) * 0.45;
  const mistake = Math.sin(elapsed * 0.31 + car.number * 2.3) > 0.995 ? 0.76 : 0;
  car.mistake = mistake;
  const targetSpeed = spec.pace * (1 + rhythm * 0.045) * (1 - mistake * 0.2);
  car.speed += Math.max(-18, Math.min(14, targetSpeed - car.speed)) * Math.min(1, dt * 1.7);
  const targetProgress = (car.progress + 0.022) % 1;
  const target = positionAt(targetProgress, spec.offset + Math.sin(elapsed * 0.8 + car.number) * 5 + mistake * 14);
  const dx = target.x - car.x;
  const dy = target.y - car.y;
  const targetAngle = Math.atan2(dy, dx);
  const delta = wrapAngle(targetAngle - car.angle);
  car.angle += Math.max(-2.2 * dt, Math.min(2.2 * dt, delta));
  const tangent = tangentAt(car.progress);
  car.progress = (car.progress + car.speed * dt / 2050) % 1;
  const place = positionAt(car.progress, spec.offset + Math.sin(elapsed * 0.8 + car.number) * 5 + mistake * 14);
  car.x = place.x;
  car.y = place.y;
  if (Math.abs(delta) > 0.7 && car.speed > 28) car.skid = Math.min(1, car.skid + dt * 2);
  else car.skid = Math.max(0, car.skid - dt);
  car.vx = Math.cos(car.angle) * car.speed;
  car.vy = Math.sin(car.angle) * car.speed;
  car.throttle = targetSpeed > car.speed ? 1 : 0;
  car.lastProgress = (car.progress - car.speed * dt / 2050 + 1) % 1;
  void tangent;
  void random;
}
