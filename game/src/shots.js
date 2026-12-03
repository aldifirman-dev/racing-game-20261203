import { LAPS_TO_WIN } from './config.js';
import { seededRandom } from './random.js';
import { positionAt, tangentAt } from './track.js';
import { updatePositions } from './state.js';

function placeCar(car, progress, lateral = 0, speed = 0) {
  const place = positionAt(progress, lateral);
  car.progress = progress;
  car.x = place.x;
  car.y = place.y;
  car.angle = tangentAt(progress).angle;
  car.speed = speed;
  car.vx = Math.cos(car.angle) * speed;
  car.vy = Math.sin(car.angle) * speed;
}

export function stageShot(name, state, seed = 1) {
  const random = seededRandom(seed);
  state.seed = seed;
  state.random = random;
  state.shot = name;
  state.paused = false;
  state.elapsed = 39.4 + random() * 0.1;
  state.bestTime = null;
  const [player, comet, vesper, juniper] = state.cars;
  if (name === 'start') {
    state.screen = 'title';
    [player, comet, vesper, juniper].forEach((car, index) => {
      placeCar(car, [0.94, 0.955, 0.97, 0.985][index], -54, 0);
    });
    return;
  }
  if (name === 'play') {
    state.screen = 'race';
    state.elapsed = 64 + random() * 2;
    player.lap = 0;
    player.checkpointIndex = 1;
    player.lapStartedAt = 26;
    placeCar(player, 0.34 + random() * 0.012, -10, 34);
    comet.lap = 0;
    comet.checkpointIndex = 1;
    placeCar(comet, 0.39 + random() * 0.01, 17, 40);
    vesper.lap = 0;
    vesper.checkpointIndex = 1;
    vesper.skid = 0.92;
    placeCar(vesper, 0.365 + random() * 0.01, 34, 37);
    vesper.angle += 0.34;
    juniper.lap = 0;
    juniper.checkpointIndex = 1;
    placeCar(juniper, 0.29 + random() * 0.012, -29, 33);
  } else if (name === 'chase') {
    state.screen = 'race';
    state.elapsed = 129 + random() * 0.5;
    player.lap = LAPS_TO_WIN - 1;
    player.checkpointIndex = 3;
    player.lapStartedAt = 41.4;
    player.bestLap = 43.8;
    player.lapTimes = [44.3, 43.8];
    placeCar(player, 0.985 + random() * 0.002, -17, 51);
    comet.lap = 2;
    comet.checkpointIndex = 3;
    placeCar(comet, 0.989 + random() * 0.002, 19, 50);
    vesper.lap = 2;
    placeCar(vesper, 0.918, 42, 44);
    juniper.lap = 2;
    placeCar(juniper, 0.89, -43, 42);
  } else {
    state.screen = 'results';
    state.elapsed = 133.276;
    state.finishTime = 133.276;
    state.totalTime = 133.276;
    player.lap = LAPS_TO_WIN;
    player.finished = true;
    player.finishTime = 133.276;
    player.lapTimes = [44.78, 44.12, 44.376];
    player.bestLap = 44.12;
    placeCar(player, 0.036, 0, 0);
    comet.lap = 2;
    placeCar(comet, 0.947, 18, 30);
    vesper.lap = 2;
    placeCar(vesper, 0.91, -28, 27);
    juniper.lap = 2;
    placeCar(juniper, 0.88, 42, 29);
  }
  updatePositions(state);
}
