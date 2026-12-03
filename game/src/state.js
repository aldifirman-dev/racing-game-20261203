import { LAPS_TO_WIN, PLAYER, RIVALS } from './config.js';
import { seededRandom } from './random.js';
import { pointAt, tangentAt } from './track.js';

function makeCar(spec, progress, lateral = 0, isPlayer = false) {
  const point = pointAt(progress);
  const tangent = tangentAt(progress);
  return {
    ...spec,
    isPlayer,
    x: point.x - tangent.y * lateral,
    y: point.y + tangent.x * lateral,
    angle: tangent.angle,
    vx: 0,
    vy: 0,
    speed: 0,
    progress,
    lap: 0,
    checkpointIndex: 0,
    finished: false,
    finishTime: 0,
    lapStartedAt: 0,
    lapTimes: [],
    bestLap: Infinity,
    lateral,
    offRoad: 0,
    skid: 0,
    mistake: 0,
    lastProgress: progress,
    throttle: 0,
  };
}

export function createRaceState() {
  const cars = [
    makeCar(PLAYER, 0.004, -20, true),
    makeCar(RIVALS[0], 0.004, 20),
    makeCar(RIVALS[1], 0.985, -44),
    makeCar(RIVALS[2], 0.985, 44),
  ];
  return {
    screen: 'title',
    cars,
    player: cars[0],
    elapsed: 0,
    countdown: 0,
    countdownLabel: '',
    countdownElapsed: 0,
    paused: false,
    muted: false,
    bestTime: null,
    position: 1,
    checkpointFlash: 0,
    checkpointText: '',
    lapFlash: 0,
    banner: '',
    bannerTimer: 0,
    wrongWay: 0,
    finishTime: 0,
    totalTime: 0,
    particles: [],
    tyreMarks: [],
    audioEvents: [],
    seed: 1,
    random: seededRandom(1),
    shot: '',
    input: { throttle: 0, brake: 0, steer: 0, handbrake: false },
  };
}

export function resetRace(state, seed = state.seed) {
  const fresh = createRaceState();
  Object.assign(state, fresh, { seed, random: seededRandom(seed), bestTime: state.bestTime });
  state.player = state.cars[0];
}

export function startCountdown(state) {
  resetRace(state, state.seed);
  state.screen = 'race';
  state.countdown = 3.2;
  state.countdownElapsed = 0;
  state.countdownLabel = '3';
  state.audioEvents.push('start');
}

export function updateCountdown(state, dt) {
  if (state.countdown <= 0) return;
  state.countdown -= dt;
  state.countdownElapsed += dt;
  const label = state.countdown > 2.2 ? '3' : state.countdown > 1.2 ? '2' : state.countdown > 0.2 ? '1' : 'GO';
  if (label !== state.countdownLabel) {
    state.countdownLabel = label;
    state.audioEvents.push(label === 'GO' ? 'go' : 'tick');
  }
  if (state.countdown <= 0) {
    state.countdown = 0;
    state.countdownLabel = '';
  }
}

export function beginRaceClock(state, dt) {
  if (state.screen === 'race' && !state.paused && state.countdown === 0) {
    state.elapsed += dt;
    for (const car of state.cars) car.lapStartedAt += dt;
  }
  state.checkpointFlash = Math.max(0, state.checkpointFlash - dt);
  state.lapFlash = Math.max(0, state.lapFlash - dt);
  state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  state.wrongWay = Math.max(0, state.wrongWay - dt);
}

function crossedForward(oldP, newP, target) {
  const old = oldP % 1;
  const next = newP % 1;
  const moved = (next - old + 1) % 1;
  const toTarget = (target - old + 1) % 1;
  return moved > 0 && moved < 0.22 && toTarget <= moved;
}

export function checkCheckpoint(state, car, oldProgress, newProgress, onTrack) {
  if (!onTrack) return;
  const checkpoints = [0.245, 0.5, 0.755];
  const target = checkpoints[car.checkpointIndex];
  if (target === undefined || !crossedForward(oldProgress, newProgress, target)) return;
  car.checkpointIndex += 1;
  if (car.isPlayer) {
    state.checkpointFlash = 1.35;
    state.checkpointText = `CHECKPOINT ${car.checkpointIndex}/3`;
    state.audioEvents.push('checkpoint');
  }
}

export function lapCompleted(state, car) {
  car.lap += 1;
  const lapTime = car.lapStartedAt;
  car.lapTimes.push(lapTime);
  car.bestLap = Math.min(car.bestLap, lapTime);
  car.lapStartedAt = 0;
  if (car.isPlayer) {
    state.lapFlash = 2.3;
    state.audioEvents.push('lap');
    if (car.lap === LAPS_TO_WIN) {
      state.banner = 'FINAL LAP';
      state.bannerTimer = 2.2;
    } else {
      state.banner = `LAP ${car.lap + 1}`;
      state.bannerTimer = 1.25;
    }
  }
  if (car.lap >= LAPS_TO_WIN) {
    car.finished = true;
    car.finishTime = state.elapsed;
    if (car.isPlayer) raceOver(state);
  }
}

export function crossFinishLine(state, car, oldProgress, newProgress, onTrack) {
  if (!onTrack || car.finished || !crossedForward(oldProgress, newProgress, 0)) return;
  if (car.checkpointIndex !== 3) {
    if (car.isPlayer) {
      state.banner = 'CHECKPOINTS MISSED';
      state.bannerTimer = 1.8;
    }
    return;
  }
  car.checkpointIndex = 0;
  lapCompleted(state, car);
}

export function updatePositions(state) {
  const ordered = [...state.cars].sort((a, b) => {
    const progressA = a.lap + a.progress;
    const progressB = b.lap + b.progress;
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    return progressB - progressA;
  });
  state.position = ordered.findIndex((car) => car.isPlayer) + 1;
}

export function raceOver(state) {
  if (state.screen === 'results') return;
  state.screen = 'results';
  state.finishTime = state.player.finishTime || state.elapsed;
  state.totalTime = state.finishTime;
  state.audioEvents.push('finish');
  updatePositions(state);
}

export function recordPlayerProgress(state, oldProgress, newProgress, onTrack) {
  const car = state.player;
  checkCheckpoint(state, car, oldProgress, newProgress, onTrack);
  crossFinishLine(state, car, oldProgress, newProgress, onTrack);
  const direction = ((newProgress - oldProgress + 1) % 1);
  if (car.isPlayer) {
    if (direction > 0.5) state.wrongWay = 0.7;
    else if (direction < 0.13) state.wrongWay = Math.max(0, state.wrongWay - 0.02);
  }
}
