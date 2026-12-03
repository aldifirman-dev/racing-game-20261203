export function createAudio() {
  let context;
  let engine;
  let engineGain;
  let droneGain;
  let muted = false;
  const voices = [];

  function ensure() {
    if (context) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    context = new AudioCtx();
    engine = context.createOscillator();
    engine.type = 'sawtooth';
    const engineFilter = context.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 380;
    engineGain = context.createGain();
    engineGain.gain.value = 0.0001;
    engine.connect(engineFilter).connect(engineGain).connect(context.destination);
    engine.start();

    const drone = context.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 54;
    const droneTone = context.createOscillator();
    droneTone.type = 'triangle';
    droneTone.frequency.value = 81;
    const blend = context.createGain();
    blend.gain.value = 0.28;
    droneGain = context.createGain();
    droneGain.gain.value = muted ? 0 : 0.012;
    drone.connect(blend).connect(droneGain).connect(context.destination);
    droneTone.connect(droneGain);
    drone.start();
    droneTone.start();
    voices.push(engine, drone, droneTone);
  }

  function tone(frequency, duration, type = 'sine', volume = 0.09) {
    if (!context || muted) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }

  return {
    activate() {
      ensure();
      if (context?.state === 'suspended') void context.resume();
    },
    update(speed, throttle, playing) {
      if (!context) return;
      const target = playing && !muted ? 0.018 + Math.min(1, speed / 58) * 0.055 : 0.0001;
      engineGain.gain.setTargetAtTime(target, context.currentTime, 0.08);
      engine.frequency.setTargetAtTime(45 + speed * 2.45 + (throttle ? 13 : 0), context.currentTime, 0.08);
      if (droneGain) droneGain.gain.setTargetAtTime(muted ? 0 : 0.012, context.currentTime, 0.2);
    },
    event(name) {
      ensure();
      if (name === 'checkpoint') {
        tone(660, 0.12);
        window.setTimeout(() => tone(880, 0.22, 'sine', 0.07), 95);
      } else if (name === 'finish') {
        tone(523, 0.25, 'triangle', 0.1);
        window.setTimeout(() => tone(659, 0.25, 'triangle', 0.09), 170);
        window.setTimeout(() => tone(784, 0.6, 'triangle', 0.08), 340);
      } else if (name === 'go') tone(784, 0.22, 'square', 0.055);
      else if (name === 'tick') tone(430, 0.09, 'sine', 0.04);
      else if (name === 'impact') tone(100, 0.12, 'sawtooth', 0.05);
      else if (name === 'lap') tone(580, 0.16, 'triangle', 0.06);
    },
    setMuted(value) {
      muted = value;
      if (context && droneGain) droneGain.gain.setTargetAtTime(muted ? 0 : 0.012, context.currentTime, 0.12);
    },
    dispose() {
      for (const voice of voices) {
        try { voice.stop(); } catch { /* already stopped */ }
      }
      if (context) void context.close();
    },
  };
}
