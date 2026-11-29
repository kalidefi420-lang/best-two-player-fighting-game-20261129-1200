// Ember Clash — shots.js
// One clear job: deterministic screenshot staging for the maker.
// Each shot mutates the REAL match state (real fighter HP, real meter,
// real projectiles, real KO state) and the renderer draws the HUD from
// that same state — nothing is painted on top, nothing is faked.
// ?shot=cover | fight | special | ko  (plus &seed= for determinism)

import { startMatch, startRound, endRound, stepMatch } from './engine.js';
import { MOVES } from './config.js';

function settle(m, frames) {
  const idle = { left: false, right: false, jump: false, down: false, block: false, jab: false, kick: false, sweep: false, uppercut: false, fireball: false, burst: false };
  for (let i = 0; i < frames; i++) stepMatch(m, idle, idle);
}

export function applyShot(m, name) {
  if (name === 'cover') {
    // Title screen: both fighters idle at full health, standing clear
    // of the menu cards at the screen's edges.
    m.phase = 'menu'; m.phaseT = 30;
    m.p1.hp = 100; m.p2.hp = 100;
    m.p1.x = 170; m.p2.x = 1110;
    return;
  }
  if (name === 'fight') {
    // Mid-fight: P1's kick is landing — drive real input so the engine
    // itself resolves the hit, then freeze one frame into the impact.
    startMatch(m);
    settle(m, 80);
    m.p2.x = m.p1.x + 96; // inside kick range
    m.p2.hp = 71;          // a few earlier exchanges already happened
    const kick = { left: false, right: false, jump: false, down: false, block: false, jab: false, kick: true, sweep: false, uppercut: false, fireball: false, burst: false };
    const idle = { left: false, right: false, jump: false, down: false, block: false, jab: false, kick: false, sweep: false, uppercut: false, fireball: false, burst: false };
    for (let i = 0; i < 11; i++) stepMatch(m, i === 0 ? kick : idle, idle);
    m.banner = ''; m.phaseT = 61; // mid-fight: no FIGHT! banner
    return;
  }
  if (name === 'special') {
    // P1 fireball in flight, meter spent; P2 blocking at reduced health.
    startMatch(m);
    settle(m, 80);
    m.p1.meter = 12; // fireball cost 25 of a built-up meter
    m.p2.hp = 58;
    m.p2.blocking = true; m.p2.state = 'block';
    m.projectiles.push({ x: 700, y: 560, vx: 9, owner: m.p1, color: m.p1.def.accent, life: 80 });
    m.p1.state = 'attack'; m.p1.move = 'fireball'; m.p1.moveT = MOVES.fireball.startup + MOVES.fireball.active + 2;
    m.floats.push({ x: 700, y: 500, text: 'EMBER BOLT!', life: 40, color: '#ffd23f' });
    m.banner = ''; m.phaseT = 61; // mid-fight: no FIGHT! banner
    return;
  }
  if (name === 'ko') {
    // Round end: P2 KO'd at 0 HP, down on the bridge; P1 wins the round.
    startMatch(m);
    settle(m, 80);
    m.p1.roundsWon = 1; m._w1 = 1;
    m.p2.hp = 0;
    m.p2.state = 'down'; m.p2.ko = true;
    m.p1.winPose = true; m.p1.state = 'idle';
    m.p1.meter = 64;
    endRound(m, m.p1, 'K.O.');
    return;
  }
}
