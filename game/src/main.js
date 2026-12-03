import { FIXED_STEP, HEIGHT, WIDTH } from './config.js';
import { createAudio } from './audio.js';
import { updateRival } from './ai.js';
import { attachInput } from './input.js';
import { moveCar, settleCarVelocity } from './physics.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import {
  beginRaceClock,
  createRaceState,
  recordPlayerProgress,
  raceOver,
  startCountdown,
  updateCountdown,
  updatePositions,
} from './state.js';

const canvas = document.querySelector('#game');
const status = document.querySelector('#status');
const ctx = canvas.getContext('2d', { alpha: false });
const state = createRaceState();
const audio = createAudio();
const query = new URLSearchParams(location.search);
const shot = query.get('shot');
const seed = Number.parseInt(query.get('seed') || '1', 10) || 1;
state.seed = seed;
state.bestTime = Number(localStorage.getItem('duskline-best-time')) || null;

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(WIDTH * dpr);
  canvas.height = Math.round(HEIGHT * dpr);
  ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
}

function restart() {
  startCountdown(state);
  state.bestTime = Number(localStorage.getItem('duskline-best-time')) || null;
  audio.activate();
}

function togglePause() {
  if (state.screen !== 'race' || state.countdown > 0) return;
  state.paused = !state.paused;
}

function toggleMute() {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
}

const controls = attachInput(canvas, state, {
  start: restart,
  restart,
  pause: togglePause,
  mute: toggleMute,
});

function resolveContacts() {
  const player = state.player;
  for (const rival of state.cars.slice(1)) {
    const dx = player.x - rival.x;
    const dy = player.y - rival.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 25 || distance < 0.001) continue;
    const nx = dx / distance;
    const ny = dy / distance;
    const overlap = 25 - distance;
    player.x += nx * overlap * 0.55;
    player.y += ny * overlap * 0.55;
    rival.x -= nx * overlap * 0.45;
    rival.y -= ny * overlap * 0.45;
    player.vx *= 0.82;
    player.vy *= 0.82;
    player.speed = Math.hypot(player.vx, player.vy);
    rival.speed *= 0.94;
  }
}

function update(dt) {
  beginRaceClock(state, dt);
  if (state.screen !== 'race' || state.paused) return;
  if (state.countdown > 0) {
    updateCountdown(state, dt);
    return;
  }
  state.input = controls.read();
  const player = state.player;
  const oldProgress = player.progress;
  const movement = moveCar(player, state.input, dt, state);
  resolveContacts();
  recordPlayerProgress(state, movement.oldProgress, movement.newProgress, movement.onTrack);
  settleCarVelocity(player, dt);
  for (const rival of state.cars.slice(1)) {
    const old = rival.progress;
    updateRival(rival, dt, state.elapsed, state.random);
    const crossedFinish = old > 0.94 && rival.progress < 0.06;
    if (crossedFinish) {
      if (rival.checkpointIndex === 3) {
        rival.checkpointIndex = 0;
        rival.lap += 1;
        rival.lapStartedAt = 0;
        if (rival.lap >= 3) {
          rival.finished = true;
          rival.finishTime = state.elapsed;
        }
      }
    } else {
      for (const checkpoint of [0.245, 0.5, 0.755]) {
        if (rival.checkpointIndex < 3 && old < checkpoint && rival.progress >= checkpoint) {
          rival.checkpointIndex += 1;
          break;
        }
      }
    }
  }
  for (const mark of state.tyreMarks) mark.life -= dt;
  if (state.tyreMarks.length > 200) state.tyreMarks.splice(0, state.tyreMarks.length - 200);
  state.tyreMarks = state.tyreMarks.filter((mark) => mark.life > 0);
  updatePositions(state);
  if (state.player.finished) {
    raceOver(state);
    if (!state.bestTime || state.player.bestLap < state.bestTime) {
      state.bestTime = state.player.bestLap;
      localStorage.setItem('duskline-best-time', String(state.bestTime));
    }
  }
}

let lastFrame = 0;
let accumulator = 0;
let gameTime = 0;
function frame(timestamp) {
  const now = timestamp / 1000;
  const dt = lastFrame ? Math.min(0.05, now - lastFrame) : 0;
  lastFrame = now;
  gameTime += dt;
  if (!state.shot) {
    accumulator += dt;
    while (accumulator >= FIXED_STEP) {
      update(FIXED_STEP);
      accumulator -= FIXED_STEP;
    }
  }
  while (state.audioEvents.length) audio.event(state.audioEvents.shift());
  audio.update(state.player?.speed || 0, state.player?.throttle || 0, state.screen === 'race' && !state.paused);
  render(ctx, state, state.shot ? state.elapsed : gameTime);
  if (status && state.screen === 'race') {
    status.textContent = `Lap ${Math.min(state.player.lap + 1, 3)} of 3, position ${state.position}, speed ${Math.round(state.player.speed * 3.6)} kilometres per hour`;
  }
  requestAnimationFrame(frame);
}

resize();
window.addEventListener('resize', resize);
if (shot && ['start', 'play', 'chase', 'end'].includes(shot)) stageShot(shot, state, seed);
else state.player = state.cars[0];
requestAnimationFrame(frame);

window.addEventListener('pagehide', () => {
  controls.destroy();
  audio.dispose();
});
