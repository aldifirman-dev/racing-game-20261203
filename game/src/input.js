const KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' ', 'r', 'p', 'm']);

export function attachInput(canvas, state, actions) {
  const held = new Set();
  const keyName = (event) => event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const onDown = (event) => {
    const key = keyName(event);
    if (KEYS.has(key)) event.preventDefault();
    if (held.has(key)) return;
    held.add(key);
    if (key === ' ' && state.screen === 'title') actions.start();
    else if (key === 'r') actions.restart();
    else if (key === 'p') actions.pause();
    else if (key === 'm') actions.mute();
  };
  const onUp = (event) => held.delete(keyName(event));
  const onBlur = () => held.clear();
  const onClick = (event) => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * 1280;
    const y = (event.clientY - bounds.top) / bounds.height * 720;
    if (state.screen === 'title') actions.start();
    else if (state.screen === 'results' && x > 420 && x < 860 && y > 490 && y < 570) actions.restart();
    else if (state.paused) actions.pause();
  };
  window.addEventListener('keydown', onDown);
  window.addEventListener('keyup', onUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onClick);
  return {
    read() {
      return {
        throttle: held.has('ArrowUp') || held.has('w'),
        brake: held.has('ArrowDown') || held.has('s'),
        steer: Number(held.has('ArrowRight') || held.has('d')) - Number(held.has('ArrowLeft') || held.has('a')),
        handbrake: held.has(' '),
      };
    },
    destroy() {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onClick);
    },
  };
}
