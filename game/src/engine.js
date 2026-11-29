// Ember Clash — engine.js
// One clear job: the fight itself. Physics, hit resolution, blocking,
// projectiles, meter, combos, hitstop, rounds and the timer. It knows
// nothing about pixels — the renderer draws what it returns.

import { ARENA, MOVES, BLOCK_CHIP, BLOCK_METER, HITSTOP_FRAMES, COMBO_WINDOW, METER_MAX } from './config.js';
import { makeFighter, startMove, moveActive, fighterRect } from './fighters.js';

export function newMatch() {
  return {
    phase: 'menu',           // menu | intro | fight | roundEnd | matchEnd
    phaseT: 0,
    p1: makeFighter('kora', 430, 1),
    p2: makeFighter('brine', 850, -1),
    timer: ARENA.roundTime,
    timerAcc: 0,
    round: 1,
    projectiles: [],
    particles: [],
    floats: [],              // damage numbers
    hitstop: 0,
    shake: 0,
    banner: '',
    bannerSub: '',
    cpuP2: false,
    winner: null,
    log: [],
  };
}

export function startRound(m) {
  m.p1 = makeFighter('kora', 430, 1);
  m.p2 = makeFighter('brine', 850, -1);
  m.p1.roundsWon = m._w1 || 0;
  m.p2.roundsWon = m._w2 || 0;
  m.projectiles = []; m.particles = []; m.floats = [];
  m.timer = ARENA.roundTime; m.timerAcc = 0;
  m.phase = 'intro'; m.phaseT = 0;
  m.banner = `ROUND ${m.round}`; m.bannerSub = 'KORA  vs  BRINE';
  m.winner = null;
}

export function startMatch(m) {
  m._w1 = 0; m._w2 = 0; m.round = 1;
  startRound(m);
}

function spawnSpark(m, x, y, color, n = 14, big = false) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = (big ? 7 : 4) * (0.5 + Math.random());
    m.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 22 + Math.random() * 10, max: 30, color, size: big ? 5 : 3 });
  }
}

function applyHit(m, atk, def, moveId) {
  const mv = MOVES[moveId];
  const blocked = def.blocking && def.onGround && def.state !== 'hit';
  const dmg = blocked ? BLOCK_CHIP : mv.damage;
  def.hp = Math.max(0, def.hp - dmg);
  def.meter = Math.min(METER_MAX, def.meter + (blocked ? BLOCK_METER : 6));
  atk.meter = Math.min(METER_MAX, atk.meter + mv.meter);
  const hx = def.x - def.facing * 20;
  const hy = 668 - def.def.height * 0.62;
  if (blocked) {
    spawnSpark(m, hx, hy, '#9adcff', 8);
    m.floats.push({ x: hx, y: hy - 20, text: 'BLOCK', life: 30, color: '#9adcff' });
  } else {
    spawnSpark(m, hx, hy, atk.def.accent, 16, mv.damage >= 13);
    m.floats.push({ x: hx, y: hy - 24, text: `-${dmg}`, life: 34, color: '#fff' });
    def.state = 'hit'; def.stateT = 0; def.hitFlash = 10;
    def.vx = atk.facing * mv.knock * (mv.damage >= 13 ? 1.4 : 1);
    if (moveId === 'uppercut') { def.vy = -9; def.onGround = false; }
    if (atk.comboT > 0 || atk.lastHitBy === moveId) atk.combo += 1; else atk.combo = 1;
    atk.comboT = COMBO_WINDOW; atk.lastHitBy = moveId;
    if (atk.combo >= 2) m.floats.push({ x: atk.x, y: 668 - atk.def.height - 40, text: `${atk.combo} HITS!`, life: 40, color: atk.def.accent });
    m.hitstop = HITSTOP_FRAMES + (mv.damage >= 13 ? 3 : 0);
    m.shake = mv.damage >= 13 ? 9 : 5;
  }
  return blocked ? 'block' : 'hit';
}

function tryMeleeHit(m, atk, def) {
  if (!atk.move || atk.moveHit || !moveActive(atk)) return null;
  const mv = MOVES[atk.move];
  if (mv.projectile) return null;
  const dist = Math.abs(atk.x - def.x);
  const reach = mv.range + def.def.width / 2;
  const atkTop = 668 - atk.def.height - atk.y;
  const defTop = 668 - def.def.height - def.y;
  const verticalOk = Math.abs(atkTop - defTop) < 120 || atk.move === 'uppercut';
  if (dist <= reach && verticalOk && Math.sign(def.x - atk.x) === atk.facing) {
    atk.moveHit = true;
    return applyHit(m, atk, def, atk.move);
  }
  return null;
}

function stepFighter(m, f, foe, input, dt) {
  f.stateT++;
  if (f.moveT !== undefined && f.state === 'attack') f.moveT++;
  if (f.hitFlash > 0) f.hitFlash--;
  if (f.comboT > 0) f.comboT--;
  if (f.state === 'hit' && f.stateT > 14) { f.state = 'idle'; f.stateT = 0; }
  if (f.state === 'attack' && f.move) {
    const mv = MOVES[f.move];
    if (f.moveT > mv.startup + mv.active + mv.recover) {
      if (f.move === 'fireball' && !f.moveHit) {
        m.projectiles.push({ x: f.x + f.facing * 50, y: 668 - f.def.height * 0.55 - f.y, vx: f.facing * 9, owner: f, color: f.def.accent, life: 90 });
        f.moveHit = true;
      }
      if (f.move === 'burst' && !f.moveHit) {
        spawnSpark(m, f.x + f.facing * 90, 668 - f.def.height * 0.6, f.def.accent, 26, true);
        if (Math.abs(foe.x - f.x) < 170) applyHit(m, f, foe, 'burst');
        f.moveHit = true;
      }
      f.move = null; f.state = 'idle'; f.stateT = 0;
    }
  }
  if (f.state === 'down' || m.phase !== 'fight') return;
  // Facing: always look at the foe.
  f.facing = foe.x >= f.x ? 1 : -1;
  f.blocking = !!input.block && f.onGround && f.state !== 'attack';
  f.crouching = !!input.down && f.onGround;
  if (f.state === 'hit' || f.state === 'attack') {
    // No movement while recovering, except knockback velocity.
  } else if (f.blocking) {
    f.state = 'block';
  } else if (input.jump && f.onGround) {
    f.vy = f.def.jumpSpeed; f.onGround = false; f.state = 'jump';
  } else if (input.left || input.right) {
    const dir = input.left ? -1 : 1;
    f.vx = dir * f.def.walkSpeed * (f.crouching ? 0.4 : 1);
    f.state = f.onGround ? 'walk' : 'jump';
    f.walkPhase += 0.25;
  } else {
    f.vx = 0;
    if (f.onGround) f.state = f.crouching ? 'crouch' : 'idle';
    else f.state = 'jump';
  }
  if (input.jab) startMove(f, 'jab');
  else if (input.kick) startMove(f, 'kick');
  else if (input.sweep) startMove(f, 'sweep');
  else if (input.uppercut) startMove(f, 'uppercut');
  else if (input.fireball) startMove(f, 'fireball');
  else if (input.burst && f.meter >= 100) startMove(f, 'burst');

  // Integrate.
  f.vy += 0.8;
  f.x += f.vx;
  f.y -= f.vy;
  if (f.y <= 0) { f.y = 0; f.vy = 0; f.onGround = true; if (f.state === 'jump') f.state = 'idle'; }
  f.x = Math.max(ARENA.leftWall + f.def.width / 2, Math.min(ARENA.rightWall - f.def.width / 2, f.x));
  // Push apart so fighters never overlap.
  const minDist = (f.def.width + foe.def.width) / 2 - 6;
  const d = foe.x - f.x;
  if (Math.abs(d) < minDist && f.y < 40 && foe.y < 40) {
    const push = (minDist - Math.abs(d)) / 2 * Math.sign(d || 1);
    f.x -= push; foe.x += push;
  }
  // Decay knockback velocity.
  f.vx *= 0.86;
  if (Math.abs(f.vx) < 0.2 && f.state !== 'walk') f.vx = 0;
}

// --- Simple CPU for P2 (solo play): approaches, blocks sometimes, attacks in range. ---
function cpuInput(m, me, foe) {
  const dist = Math.abs(foe.x - me.x);
  const r = Math.random();
  const inp = { left: false, right: false, jump: false, down: false, block: false, jab: false, kick: false, sweep: false, uppercut: false, fireball: false, burst: false };
  const toward = foe.x > me.x ? 'right' : 'left';
  if (foe.state === 'attack' && dist < 140 && r < 0.3) inp.block = true;
  else if (dist > 150) inp[toward] = true;
  else if (dist > 95 && r < 0.25) inp.fireball = me.meter >= 25;
  else if (dist <= 105) {
    if (r < 0.3) inp.kick = true;
    else if (r < 0.5) inp.jab = true;
    else if (r < 0.62 && foe.y > 10) inp.uppercut = true;
    else if (r < 0.72) inp.sweep = true;
    else if (me.meter >= 100) inp.burst = true;
  }
  if (r < 0.04) inp.jump = true;
  return inp;
}

export function stepMatch(m, input1, input2, dt = 1) {
  m.phaseT++;
  // Particles and floats always animate.
  for (const p of m.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life--; }
  m.particles = m.particles.filter((p) => p.life > 0);
  for (const fl of m.floats) { fl.y -= 1.2; fl.life--; }
  m.floats = m.floats.filter((f) => f.life > 0);
  if (m.shake > 0) m.shake *= 0.85;
  if (m.hitstop > 0) { m.hitstop--; return null; }

  if (m.phase === 'intro') {
    if (m.phaseT === 1) m.banner = `ROUND ${m.round}`;
    if (m.phaseT > 70) { m.phase = 'fight'; m.phaseT = 0; m.banner = 'FIGHT!'; }
    return null;
  }
  if (m.phase !== 'fight') return null;

  // Timer (60 fps assumed; dt folds in).
  m.timerAcc += dt;
  if (m.timerAcc >= 60) { m.timerAcc -= 60; m.timer--; }
  if (m.timer <= 0) {
    endRound(m, m.p1.hp === m.p2.hp ? null : m.p1.hp > m.p2.hp ? m.p1 : m.p2, 'TIME UP');
    return 'time';
  }

  const i2 = m.cpuP2 ? cpuInput(m, m.p2, m.p1) : input2;
  stepFighter(m, m.p1, m.p2, input1, dt);
  stepFighter(m, m.p2, m.p1, i2, dt);
  const h1 = tryMeleeHit(m, m.p1, m.p2);
  const h2 = tryMeleeHit(m, m.p2, m.p1);
  // Projectiles.
  for (const pr of m.projectiles) {
    pr.x += pr.vx; pr.life--;
    const foe = pr.owner === m.p1 ? m.p2 : m.p1;
    const r = fighterRect(foe);
    if (pr.x > r.x - 10 && pr.x < r.x + r.w + 10 && pr.y > r.y - 10 && pr.y < r.y + r.h + 10) {
      applyHit(m, pr.owner, foe, 'fireball');
      spawnSpark(m, pr.x, pr.y, pr.color, 12);
      pr.life = 0;
    }
  }
  m.projectiles = m.projectiles.filter((p) => p.life > 0 && p.x > 0 && p.x < ARENA.width);

  // KO check.
  if (m.p1.hp <= 0 || m.p2.hp <= 0) {
    const winner = m.p1.hp <= 0 ? m.p2 : m.p1;
    const loser = m.p1.hp <= 0 ? m.p1 : m.p2;
    loser.state = 'down'; loser.ko = true;
    winner.winPose = true;
    endRound(m, winner, 'K.O.');
    return 'ko';
  }
  return h1 || h2;
}

export function endRound(m, winner, how) {
  m._w1 = m.p1.roundsWon; m._w2 = m.p2.roundsWon;
  if (winner) {
    if (winner === m.p1) m._w1++; else m._w2++;
    winner.roundsWon = winner === m.p1 ? m._w1 : m._w2;
  }
  m.phase = 'roundEnd'; m.phaseT = 0;
  m.banner = how;
  m.bannerSub = winner ? `${winner.def.name} TAKES ROUND ${m.round}` : 'DRAW — NO POINT';
  m.winner = winner;
  m.log.push(`Round ${m.round}: ${winner ? winner.def.name : 'draw'} (${how})`);
}

export function advanceAfterRound(m) {
  if (m._w1 >= ARENA.roundsToWin || m._w2 >= ARENA.roundsToWin) {
    m.phase = 'matchEnd'; m.phaseT = 0;
    m.banner = 'WINNER';
    m.bannerSub = `${(m._w1 >= ARENA.roundsToWin ? m.p1 : m.p2).def.name} WINS THE MATCH`;
    m.winner = m._w1 >= ARENA.roundsToWin ? m.p1 : m.p2;
  } else {
    m.round++;
    startRound(m);
  }
}
