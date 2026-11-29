// Ember Clash — render.js
// One clear job: everything the eye sees. The lantern-bridge arena,
// the health bars / timer / round pips / meters, hit sparks, damage
// numbers, projectiles, menus and banners — all drawn from the live
// match state, never from hard-coded numbers.

import { ARENA } from './config.js';
import { drawFighter } from './fighters.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawArena(ctx, t) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  sky.addColorStop(0, '#1b1035');
  sky.addColorStop(0.45, '#57244d');
  sky.addColorStop(0.75, '#c65a2e');
  sky.addColorStop(1, '#2a1420');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Moon and stars.
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath(); ctx.arc(1060, 110, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1b1035';
  ctx.beginPath(); ctx.arc(1082, 96, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 173) % 1280, sy = (i * 97) % 260;
    ctx.globalAlpha = 0.3 + 0.35 * Math.sin(t * 0.05 + i);
    ctx.fillRect(sx, sy, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
  // Distant pagoda roofs — kept low and muted so the fighters read.
  ctx.fillStyle = '#2e1a3d';
  for (const [x, w, h] of [[60, 220, 230], [330, 180, 280], [900, 200, 260], [1140, 160, 230]]) {
    ctx.fillRect(x, 668 - h, w, h);
    ctx.beginPath(); ctx.moveTo(x - 14, 668 - h); ctx.lineTo(x + w / 2, 668 - h - 46); ctx.lineTo(x + w + 14, 668 - h); ctx.closePath(); ctx.fill();
  }
  // Paper lanterns strung across the bridge.
  ctx.strokeStyle = '#3a1c2e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(640, 210, 1280, 150); ctx.stroke();
  const lanternCols = ['#ff5a3c', '#ffd23f', '#ff8fb3', '#7ef0d4'];
  for (let i = 0; i < 9; i++) {
    const lx = 90 + i * 140;
    const ly = 150 + Math.sin((lx / 1280) * Math.PI) * 48 + Math.sin(t * 0.06 + i * 1.7) * 4;
    ctx.strokeStyle = '#3a1c2e';
    ctx.beginPath(); ctx.moveTo(lx, ly - 26); ctx.lineTo(lx, ly - 8); ctx.stroke();
    ctx.fillStyle = lanternCols[i % 4];
    ctx.beginPath(); ctx.ellipse(lx, ly + 8, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(lx, ly + 8, 7, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Bridge deck.
  ctx.fillStyle = '#4a2c1c';
  ctx.fillRect(0, 668, ARENA.width, 132);
  ctx.fillStyle = '#6b4226';
  for (let x = 0; x < 1280; x += 64) ctx.fillRect(x, 668, 60, 10);
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(0, 668, ARENA.width, 4);
  // Torii-style posts at the ends.
  for (const px of [40, 1220]) {
    ctx.fillStyle = '#a33327';
    ctx.fillRect(px - 8, 520, 16, 148);
    ctx.fillRect(px - 34, 512, 68, 12);
  }
  // Drifting embers.
  for (let i = 0; i < 24; i++) {
    const ex = (i * 211 + t * (0.4 + (i % 3) * 0.25)) % 1280;
    const ey = 620 - ((i * 137 + t * 0.7) % 620);
    ctx.fillStyle = i % 2 ? '#ffb347' : '#ff7a1a';
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function healthBar(ctx, x, y, w, f, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 4, y - 4, w + 8, 34, 8); ctx.fill();
  ctx.fillStyle = '#2b0d12';
  roundRect(ctx, x, y, w, 26, 5); ctx.fill();
  const frac = Math.max(0, f.hp / f.def.maxHp);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  if (frac > 0.5) { grad.addColorStop(0, '#ffe14d'); grad.addColorStop(1, '#37d67a'); }
  else if (frac > 0.25) { grad.addColorStop(0, '#ffb347'); grad.addColorStop(1, '#ff7a1a'); }
  else { grad.addColorStop(0, '#ff3b30'); grad.addColorStop(1, '#ff7a1a'); }
  ctx.fillStyle = grad;
  if (flip) {
    roundRect(ctx, x + w * (1 - frac), y, w * frac, 26, 5); ctx.fill();
  } else {
    roundRect(ctx, x, y, w * frac, 26, 5); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(`${f.def.name}  ${Math.ceil(f.hp)}`, flip ? x + w : x, y + 52);
}

function meterBar(ctx, x, y, w, f, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 3, y - 3, w + 6, 14, 6); ctx.fill();
  ctx.fillStyle = '#101830';
  roundRect(ctx, x, y, w, 8, 4); ctx.fill();
  const frac = f.meter / 100;
  ctx.fillStyle = f.meter >= 100 ? '#ffd23f' : f.def.accent;
  if (flip) roundRect(ctx, x + w * (1 - frac), y, w * frac, 8, 4);
  else roundRect(ctx, x, y, w * frac, 8, 4);
  ctx.fill();
  if (f.meter >= 100) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText('BURST READY — press special!', flip ? x + w : x, y + 28);
  }
}

function drawHud(ctx, m) {
  healthBar(ctx, 60, 28, 470, m.p1, false);
  healthBar(ctx, 750, 28, 470, m.p2, true);
  // Timer.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.arc(640, 48, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(640, 48, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, m.timer)), 640, 59);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < m.p1.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(560 - i * 26, 124, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < m.p2.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(720 + i * 26, 124, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`ROUND ${m.round} — FIRST TO 2`, 640, 100);
  meterBar(ctx, 60, 92, 300, m.p1, false);
  meterBar(ctx, 920, 92, 300, m.p2, true);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H fireball · T burst', 60, 146);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , jab · . kick · / fireball · Shift burst', 1220, 146);
}

function drawEffects(ctx, m) {
  for (const pr of m.projectiles) {
    const g = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 26);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.4, pr.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(pr.x, pr.y, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(pr.x, pr.y, 8, 0, Math.PI * 2); ctx.fill();
  }
  for (const p of m.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const fl of m.floats) {
    ctx.globalAlpha = Math.min(1, fl.life / 18);
    ctx.fillStyle = fl.color;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 4;
    ctx.strokeText(fl.text, fl.x, fl.y);
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;
}

function bigBanner(ctx, m, t) {
  if (!m.banner) return;
  const pulse = 1 + 0.04 * Math.sin(t * 0.25);
  ctx.save();
  ctx.translate(640, 330);
  ctx.scale(pulse, pulse);
  ctx.font = 'bold 92px sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.lineWidth = 12;
  ctx.strokeText(m.banner, 0, 0);
  ctx.fillStyle = m.banner === 'K.O.' ? '#ff3b30' : m.banner === 'FIGHT!' ? '#ffd23f' : '#fff';
  ctx.fillText(m.banner, 0, 0);
  if (m.bannerSub) {
    ctx.font = 'bold 30px sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 7;
    ctx.strokeText(m.bannerSub, 0, 52);
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(m.bannerSub, 0, 52);
  }
  ctx.restore();
}

function drawMenu(ctx, m, t) {
  ctx.fillStyle = 'rgba(10,6,24,0.55)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 10;
  ctx.strokeText('EMBER CLASH', 640, 210);
  ctx.fillText('EMBER CLASH', 640, 210);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('KORA the Ember Fox  vs  BRINE the Tide Turtle', 640, 262);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('A two-player duel on the Lantern Bridge — first to win 2 rounds takes the match.', 640, 300);
  // Fighter cards.
  for (const [i, f] of [m.p1, m.p2].entries()) {
    const x = 340 + i * 340;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, x - 130, 350, 260, 190, 14); ctx.fill();
    ctx.strokeStyle = f.def.accent; ctx.lineWidth = 3;
    roundRect(ctx, x - 130, 350, 260, 190, 14); ctx.stroke();
    ctx.fillStyle = f.def.color;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(f.def.name, x, 400);
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText(f.def.title, x, 432);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(i === 0 ? 'P1 — A/D/W/S + F/G/H' : 'P2 — Arrows + , . /', x, 466);
    ctx.fillText(i === 0 ? 'T = Ember Burst (full meter)' : 'Shift = Tide Burst (full meter)', x, 492);
  }
  const blink = 0.6 + 0.4 * Math.sin(t * 0.15);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('CLICK START or press ENTER — C toggles a CPU opponent for P2', 640, 600);
  ctx.globalAlpha = 1;
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#cbb8d8';
  ctx.fillText('Jab · Kick · Sweep · Uppercut · Fireball · Burst — block to chip, build meter, read your rival.', 640, 640);
  ctx.fillText('Mouse: click the fighters to hear their taunts. M mutes the music.', 640, 668);
}

export function render(ctx, m, t) {
  ctx.save();
  if (m.shake > 0.5) ctx.translate((Math.random() - 0.5) * m.shake, (Math.random() - 0.5) * m.shake);
  drawArena(ctx, t);
  if (m.phase === 'menu') {
    drawFighter(ctx, m.p1, t);
    drawFighter(ctx, m.p2, t);
    drawMenu(ctx, m, t);
    ctx.restore();
    return;
  }
  drawHud(ctx, m);
  drawFighter(ctx, m.p1, t);
  drawFighter(ctx, m.p2, t);
  drawEffects(ctx, m);
  if (m.phase === 'intro' || m.phase === 'fight') {
    if (m.phaseT < 60 || m.banner === 'FIGHT!') bigBanner(ctx, m, t);
  } else if (m.phase === 'roundEnd' || m.phase === 'matchEnd') {
    bigBanner(ctx, m, t);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    const hint = m.phase === 'matchEnd'
      ? 'Press R to play again — the bridge remembers every duel.'
      : 'Press SPACE for the next round';
    const blink = 0.6 + 0.4 * Math.sin(t * 0.15);
    ctx.globalAlpha = blink;
    ctx.fillText(hint, 640, 460);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
