export const WIDTH = 1280;
export const HEIGHT = 720;
export const TAU = Math.PI * 2;
export const FIXED_STEP = 1 / 60;
export const LAPS_TO_WIN = 3;
export const TRACK = {
  cx: 640,
  cy: 360,
  rx: 424,
  ry: 224,
  roadWidth: 112,
  shoulderWidth: 16,
  length: 2050,
};
export const PLAYER = {
  id: 'player',
  name: 'Kestrel',
  number: 7,
  color: '#ff7138',
  accent: '#ffe2b7',
  maxSpeed: 58,
  acceleration: 25,
  braking: 48,
  grip: 7.4,
  steerRate: 2.45,
};
export const RIVALS = [
  { id: 'comet', name: 'Comet', number: 3, color: '#45d3c3', accent: '#d3fff2', pace: 43.5, offset: -18, wobble: 0.008 },
  { id: 'vesper', name: 'Vesper', number: 9, color: '#a28cff', accent: '#efe8ff', pace: 42.8, offset: 19, wobble: 0.011 },
  { id: 'juniper', name: 'Juniper', number: 5, color: '#9ad36a', accent: '#efffcf', pace: 41.9, offset: -34, wobble: 0.013 },
];
export const CHECKPOINTS = [0.245, 0.5, 0.755];
