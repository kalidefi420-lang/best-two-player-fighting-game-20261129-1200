// Ember Clash — main.js
// One clear job: boot the canvas, run the frame loop, and wire input,
// sound, the engine and the renderer together. The menu, the fight,
// the round flow and the screenshot staging all meet here.

import { ARENA } from './config.js';
import { newMatch, startMatch, stepMatch, advanceAfterRound } from './engine.js';
import { render } from './render.js';
import { makeInput, bindInput, playerIntents, endFrame } from './input.js';
import { SoundBank } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

// Deterministic staging: same seed, same embers and sparks every run.
let seedState = seed * 2654435761 >>> 0;
Math.random = () => {
  seedState = (seedState * 1664525 + 1013904223) >>> 0;
  return seedState / 4294967296;
};

const match = newMatch();
const input = makeInput();
const sound = new SoundBank();
bindInput(input, canvas);

if (shotName) {
  applyShot(match, shotName);
} else {
  match.phase = 'menu';
}

let last = 0;
let frame = 0;
let lastResult = null;

function loop(ts) {
  const t = frame++;
  if (shotName) {
    // Staged shot: draw the frozen state once and stop animating the
    // fight (embers still drift from the seeded clock, deterministically).
    render(ctx, match, t);
    if (t > 4) return; // keep the canvas exactly as staged
    requestAnimationFrame(loop);
    return;
  }
  const [i1, i2] = playerIntents(input);

  if (match.phase === 'menu') {
    if (input.pressed.has('Enter') || input.mouse.clicked) {
      sound.ensure(); sound.select(); sound.startMusic();
      startMatch(match);
      sound.round();
    }
    if (input.pressed.has('KeyC')) { match.cpuP2 = !match.cpuP2; }
    if (input.mouse.clicked) {
      const { x, y } = input.mouse;
      if (y > 340 && y < 540) {
        if (x > 210 && x < 470) sound.ensure() || null;
      }
    }
  } else if (match.phase === 'fight' || match.phase === 'intro') {
    if (input.pressed.has('KeyM')) { sound.musicOn = !sound.musicOn; }
    if (input.pressed.has('KeyC')) { match.cpuP2 = !match.cpuP2; }
    const result = stepMatch(match, i1, i2);
    if (result === 'hit') sound.hit();
    else if (result === 'block') sound.block();
    else if (result === 'ko' || result === 'time') sound.ko();
    if (i1.jab) sound.jab();
    if (i1.kick || i1.sweep) sound.kick();
    if (i1.uppercut) sound.uppercut();
    if (i1.fireball) sound.fireball();
    if (i1.burst) sound.burst();
    if (i2.jab) sound.jab();
    if (i2.kick || i2.sweep) sound.kick();
    if (i2.uppercut) sound.uppercut();
    if (i2.fireball) sound.fireball();
    if (i2.burst) sound.burst();
    lastResult = result;
  } else if (match.phase === 'roundEnd') {
    stepMatch(match, i1, i2);
    if (input.pressed.has('Space') || input.mouse.clicked) advanceAfterRound(match);
  } else if (match.phase === 'matchEnd') {
    stepMatch(match, i1, i2);
    if (input.pressed.has('KeyR') || input.mouse.clicked) {
      match.round = 1; match._w1 = 0; match._w2 = 0;
      startMatch(match);
    }
  }

  render(ctx, match, t);
  endFrame(input);
  requestAnimationFrame(loop);
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / ARENA.width, window.innerHeight / ARENA.height);
  canvas.style.width = `${Math.floor(ARENA.width * scale)}px`;
  canvas.style.height = `${Math.floor(ARENA.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
canvas.width = ARENA.width;
canvas.height = ARENA.height;

// Announce state for screen readers.
const status = document.getElementById('status');
setInterval(() => {
  if (!status) return;
  status.textContent = match.phase === 'fight'
    ? `Round ${match.round}. Kora ${Math.ceil(match.p1.hp)} health, Brine ${Math.ceil(match.p2.hp)} health, ${match.timer} seconds left.`
    : match.phase === 'menu' ? 'Ember Clash menu. Press Enter to start.'
    : match.banner || match.phase;
}, 1000);

requestAnimationFrame(loop);
