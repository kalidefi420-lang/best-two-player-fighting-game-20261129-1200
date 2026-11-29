// Ember Clash — config.js
// One clear job: every tunable number for the fight lives here so the
// engine, the fighters and the renderer all agree on the same rules.
// Original game: KORA (ember fox) vs BRINE (tide turtle) duel on the
// Lantern Bridge. No commercial game, character, art or music is copied.

export const ARENA = {
  width: 1280,
  height: 800,
  floorY: 668,
  leftWall: 70,
  rightWall: 1210,
  roundTime: 60,
  roundsToWin: 2,
};

export const FIGHTER_DEFS = {
  kora: {
    id: 'kora',
    name: 'KORA',
    title: 'Ember Fox',
    color: '#ff7a1a',
    dark: '#c33d00',
    accent: '#ffd23f',
    skin: '#ff9d45',
    height: 184,
    width: 62,
    walkSpeed: 4.6,
    jumpSpeed: -15.5,
    maxHp: 100,
    taunt: 'The bridge burns for me!',
  },
  brine: {
    id: 'brine',
    name: 'BRINE',
    title: 'Tide Turtle',
    color: '#1fb6c9',
    dark: '#0b5e75',
    accent: '#7ef0d4',
    skin: '#2fae8f',
    height: 168,
    width: 86,
    walkSpeed: 3.6,
    jumpSpeed: -14,
    maxHp: 100,
    taunt: 'The tide always returns.',
  },
};

// Every move: reach (px), damage, startup / active / recovery frames,
// knockback, meter gained, and the arc it draws. Distinct reach and
// recovery is what makes the match-up learnable.
export const MOVES = {
  jab:       { damage: 5,  range: 78,  startup: 4,  active: 3,  recover: 8,  knock: 3,  meter: 7,  height: 'mid' },
  kick:      { damage: 9,  range: 108, startup: 8,  active: 4,  recover: 14, knock: 6,  meter: 11, height: 'mid' },
  sweep:     { damage: 7,  range: 96,  startup: 10, active: 4,  recover: 18, knock: 8,  meter: 10, height: 'low' },
  uppercut:  { damage: 13, range: 84,  startup: 9,  active: 5,  recover: 22, knock: 11, meter: 16, height: 'high' },
  fireball:  { damage: 8,  range: 999, startup: 12, active: 2,  recover: 20, knock: 5,  meter: -25, height: 'mid', projectile: true },
  burst:     { damage: 20, range: 150, startup: 14, active: 6,  recover: 26, knock: 16, meter: -100, height: 'mid', special: true },
};

export const BLOCK_CHIP = 1;        // damage that leaks through a block
export const BLOCK_METER = 4;       // meter gained by the blocker
export const HITSTOP_FRAMES = 5;    // freeze on a clean hit
export const COMBO_WINDOW = 50;     // frames a combo stays alive
export const METER_MAX = 100;
