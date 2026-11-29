// Ember Clash — input.js
// One clear job: turn keyboard and mouse into per-frame intents.
// P1: A/D move, W jump, S block, F jab, G kick, V sweep, R uppercut,
// H fireball, T burst. P2: arrows + , . / and Shift. Edge-triggered
// attacks (a fresh press fires once) so inputs come out when meant.

export function makeInput() {
  return {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: 0, y: 0, clicked: false },
  };
}

const P1 = {
  left: ['KeyA'], right: ['KeyD'], jump: ['KeyW'], down: ['KeyS'], block: ['KeyS'],
  jab: ['KeyF'], kick: ['KeyG'], sweep: ['KeyV'], uppercut: ['KeyR'],
  fireball: ['KeyH'], burst: ['KeyT'],
};
const P2 = {
  left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], down: ['ArrowDown'], block: ['ArrowDown'],
  jab: ['Comma'], kick: ['Period'], sweep: ['Slash'], uppercut: ['KeyL'],
  fireball: ['Numpad3', 'KeyK'], burst: ['ShiftRight', 'ShiftLeft', 'KeyM'],
};
// Numpad fallbacks for P2 attacks.
P2.jab.push('Numpad1'); P2.kick.push('Numpad2'); P2.uppercut.push('Numpad0');

function buildIntent(input, map) {
  const held = (codes) => codes.some((c) => input.keys.has(c));
  const hit = (codes) => codes.some((c) => input.pressed.has(c));
  return {
    left: held(map.left), right: held(map.right),
    jump: hit(map.jump), down: held(map.down), block: held(map.block),
    jab: hit(map.jab), kick: hit(map.kick), sweep: hit(map.sweep),
    uppercut: hit(map.uppercut), fireball: hit(map.fireball), burst: hit(map.burst),
  };
}

export function playerIntents(input) {
  return [buildIntent(input, P1), buildIntent(input, P2)];
}

export function bindInput(input, canvas) {
  const down = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  };
  const up = (e) => input.keys.delete(e.code);
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => input.keys.clear());
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (1280 / r.width);
    input.mouse.y = (e.clientY - r.top) * (800 / r.height);
  });
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (1280 / r.width);
    input.mouse.y = (e.clientY - r.top) * (800 / r.height);
    input.mouse.clicked = true;
  });
}

export function endFrame(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}
