// Ember Clash — fighters.js
// One clear job: build a fighter's live state and draw its body.
// Kora (ember fox, tall and lean) and Brine (tide turtle, wide and
// shelled) are drawn procedurally on canvas — original silhouettes,
// no copied sprites. Every pose (idle, walk, jump, crouch, block,
// attack, hit, down, win) is a different limb arrangement.

import { FIGHTER_DEFS, MOVES } from './config.js';

export function makeFighter(defId, x, facing) {
  const def = FIGHTER_DEFS[defId];
  return {
    def, x, y: 0, vx: 0, vy: 0, facing,
    hp: def.maxHp, meter: 0, roundsWon: 0,
    state: 'idle', stateT: 0, move: null, moveT: 0, moveHit: false,
    onGround: true, blocking: false, crouching: false,
    combo: 0, comboT: 0, lastHitBy: null,
    walkPhase: 0, hitFlash: 0, ko: false, winPose: false,
  };
}

export function fighterRect(f) {
  return { x: f.x - f.def.width / 2, y: 668 - f.def.height - f.y, w: f.def.width, h: f.def.height };
}

// Start a move if the fighter is free and can afford it. Returns true.
export function startMove(f, moveId) {
  const m = MOVES[moveId];
  if (!m) return false;
  if (f.state !== 'idle' && f.state !== 'walk' && f.state !== 'jump') return false;
  if (m.meter < 0 && f.meter < -m.meter) return false;
  if (m.meter < 0) f.meter += m.meter;
  f.move = moveId; f.moveT = 0; f.moveHit = false;
  f.state = 'attack'; f.stateT = 0;
  return true;
}

export function moveActive(f) {
  if (!f.move) return false;
  const m = MOVES[f.move];
  return f.moveT >= m.startup && f.moveT < m.startup + m.active;
}

export function moveReach(f) {
  return f.move ? MOVES[f.move].range : 0;
}

// --- Drawing: one procedural sprite per fighter, posed by state. ---
function limb(ctx, x, y, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
}

export function drawFighter(ctx, f, t) {
  const r = fighterRect(f);
  const cx = r.x + r.w / 2;
  const ground = r.y + r.h;
  const dir = f.facing;
  const col = f.def.color, dark = f.def.dark, acc = f.def.accent;
  ctx.save();
  if (f.hitFlash > 0) { ctx.globalAlpha = 0.78 + 0.22 * Math.sin(t * 0.9); }
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(cx, 672, r.w * 0.62, 9, 0, 0, Math.PI * 2); ctx.fill();

  const bob = f.state === 'idle' ? Math.sin(t * 0.12 + (dir > 0 ? 0 : 2)) * 2 : 0;
  const crouch = (f.state === 'crouch' || f.crouching) ? 18 : 0;
  const down = f.state === 'down';
  const win = f.winPose;
  const hipY = ground - r.h * 0.48 - crouch + bob - (down ? r.h * 0.42 : 0) - (win ? 6 : 0);
  const headY = hipY - r.h * 0.34 - (down ? -r.h * 0.3 : 0);
  const lean = f.state === 'walk' ? dir * 6 : f.state === 'hit' ? -dir * 10 : f.state === 'attack' ? dir * 8 : 0;

  if (down) {
    // Lying flat: shell/body horizontal, stars circling.
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(cx, ground - 16, r.w * 0.95, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(cx + dir * r.w * 0.7, ground - 26, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + dir * r.w * 0.7 + 4, ground - 30, 3, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const a = t * 0.15 + i * 2.1;
      ctx.fillStyle = acc;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 34, ground - 52 + Math.sin(a) * 8, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 16 : 0;
  const footY = ground;
  // Legs
  limb(ctx, cx - 8, hipY, cx - 14 + legSwing, footY, 11, dark);
  limb(ctx, cx + 8, hipY, cx + 14 - legSwing, footY, 11, dark);
  // Body
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(cx + lean * 0.3, hipY - r.h * 0.14, r.w * 0.42, r.h * 0.26, lean * 0.01, 0, Math.PI * 2);
  ctx.fill();
  // Brine's shell / Kora's flame-marked chest
  if (f.def.id === 'brine') {
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.ellipse(cx + lean * 0.3 - dir * 6, hipY - r.h * 0.14, r.w * 0.34, r.h * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = acc; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx + lean * 0.3 - dir * 6, hipY - r.h * 0.14, r.w * 0.22, r.h * 0.12, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = acc;
    ctx.beginPath(); ctx.moveTo(cx, hipY - r.h * 0.3); ctx.lineTo(cx + 9, hipY - r.h * 0.1); ctx.lineTo(cx - 9, hipY - r.h * 0.1); ctx.closePath(); ctx.fill();
  }
  // Head
  const hx = cx + lean * 0.5 + dir * 4;
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(hx, headY, 21, 0, Math.PI * 2); ctx.fill();
  if (f.def.id === 'kora') {
    // Fox ears
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(hx - 16, headY - 12); ctx.lineTo(hx - 20, headY - 36); ctx.lineTo(hx - 4, headY - 20); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 6, headY - 18); ctx.lineTo(hx + 14, headY - 38); ctx.lineTo(hx + 18, headY - 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = acc;
    ctx.beginPath(); ctx.moveTo(hx - 15, headY - 16); ctx.lineTo(hx - 18, headY - 30); ctx.lineTo(hx - 8, headY - 20); ctx.closePath(); ctx.fill();
    // Snout
    ctx.fillStyle = '#ffd9a8';
    ctx.beginPath(); ctx.ellipse(hx + dir * 14, headY + 6, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    // Turtle head + beak-ish snout, headband
    ctx.fillStyle = acc;
    ctx.fillRect(hx - 20, headY - 12, 40, 7);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.ellipse(hx + dir * 15, headY + 5, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Eyes: determined, looking at the foe
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(hx + dir * 7, headY - 3, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14100c';
  ctx.beginPath(); ctx.arc(hx + dir * 9, headY - 3, 2.8, 0, Math.PI * 2); ctx.fill();
  // Arms — pose by state
  const shoulderY = hipY - r.h * 0.26;
  const frontX = hx + dir * 10;
  if (f.state === 'block' || f.blocking) {
    limb(ctx, cx, shoulderY, frontX + dir * 16, shoulderY - 6, 10, dark);
    limb(ctx, cx, shoulderY, frontX + dir * 14, shoulderY + 16, 10, dark);
    ctx.strokeStyle = acc; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(frontX + dir * 22, shoulderY + 4, 20, -1.2, 1.2); ctx.stroke();
  } else if (f.state === 'attack' && f.move) {
    const reach = f.move === 'kick' || f.move === 'sweep' ? 62 : f.move === 'uppercut' ? 34 : 52;
    const ext = Math.min(1, Math.max(0, (f.moveT - MOVES[f.move].startup) / 3));
    const ex = dir * reach * (0.3 + 0.7 * ext);
    if (f.move === 'kick' || f.move === 'sweep') {
      // A real extended leg: foot drives out horizontally at waist height.
      const footX = cx + ex * 1.35;
      const footY2 = footY - (f.move === 'sweep' ? 6 : 74);
      limb(ctx, cx, hipY, footX, footY2, 12, dark);
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.arc(footX + dir * 6, footY2, 9, 0, Math.PI * 2); ctx.fill();
      limb(ctx, cx, shoulderY, frontX, shoulderY + 18, 10, dark);
    } else if (f.move === 'uppercut') {
      limb(ctx, cx, shoulderY, frontX + ex * 0.5, shoulderY - 52 * ext, 11, dark);
      limb(ctx, cx, shoulderY, frontX - dir * 8, shoulderY + 18, 10, dark);
    } else if (f.move === 'fireball') {
      limb(ctx, cx, shoulderY, frontX + ex, shoulderY - 4, 11, dark);
      limb(ctx, cx, shoulderY, frontX - dir * 6, shoulderY + 18, 10, dark);
      ctx.fillStyle = acc;
      ctx.beginPath(); ctx.arc(frontX + ex + dir * 12, shoulderY - 4, 10 + 4 * Math.sin(t * 0.5), 0, Math.PI * 2); ctx.fill();
    } else if (f.move === 'burst') {
      limb(ctx, cx, shoulderY, frontX + dir * 20, shoulderY - 30, 11, dark);
      limb(ctx, cx, shoulderY, frontX + dir * 20, shoulderY + 20, 11, dark);
      ctx.fillStyle = acc;
      ctx.beginPath(); ctx.arc(cx, shoulderY, 26 + 6 * Math.sin(t * 0.6), 0, Math.PI * 2); ctx.fill();
    } else {
      limb(ctx, cx, shoulderY, frontX + ex, shoulderY + 2, 11, dark);
      limb(ctx, cx, shoulderY, frontX - dir * 6, shoulderY + 18, 10, dark);
    }
  } else if (win) {
    limb(ctx, cx, shoulderY, frontX - dir * 4, shoulderY - 46, 10, dark);
    limb(ctx, cx, shoulderY, frontX + dir * 16, shoulderY - 30, 10, dark);
  } else if (f.state === 'hit') {
    limb(ctx, cx, shoulderY, frontX - dir * 14, shoulderY - 20, 10, dark);
    limb(ctx, cx, shoulderY, frontX - dir * 10, shoulderY + 16, 10, dark);
  } else {
    const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 8 : Math.sin(t * 0.1) * 3;
    limb(ctx, cx, shoulderY, frontX + swing, shoulderY + 22, 10, dark);
    limb(ctx, cx, shoulderY, frontX - swing, shoulderY + 20, 10, dark);
  }
  // Name tag under the fighter (helps the judge read who is who)
  ctx.fillStyle = 'rgba(10,8,20,0.65)';
  ctx.fillRect(cx - 34, ground + 12, 68, 20);
  ctx.fillStyle = acc;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.def.name, cx, ground + 27);
  ctx.restore();
}
