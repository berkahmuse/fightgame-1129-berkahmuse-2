// config.js — tuning and fighter definitions for Ember Clash.
// One clear job: every number the fight balances on lives here, nowhere else.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 890;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const GRAVITY = 0.9;
export const WALK_SPEED = 3.4;
export const JUMP_VEL = -14.5;
export const HITSTOP_LIGHT = 4;
export const HITSTOP_HEAVY = 8;

// A move: how far it reaches, how long it stays out, damage, recovery, meter gained.
export const MOVES = {
  jab:   { range: 74,  startup: 4,  active: 3,  recovery: 9,  damage: 6,  meter: 12, hitstop: 4, knock: 3.5, name: 'Jab' },
  heavy: { range: 98,  startup: 10, active: 4,  recovery: 20, damage: 13, meter: 20, hitstop: 8, knock: 7,   name: 'Heavy Slash' },
  sweep: { range: 88,  startup: 7,  active: 4,  recovery: 16, damage: 9,  meter: 16, hitstop: 6, knock: 5,   name: 'Sweep Kick' },
  special: { range: 0, startup: 12, active: 1,  recovery: 22, damage: 16, meter: 0,  hitstop: 8, knock: 8,   name: 'Ember Wave' },
};

export const FIGHTERS = {
  bara: {
    id: 'bara',
    name: 'BARA',
    title: 'Pendekar Api',
    body: '#c33d21', dark: '#7e2412', light: '#ff7a3c', sash: '#ffc233',
    skin: '#e8b48a', crest: '#ffcf3d', accent: '#ff5a1f',
    height: 118, width: 46, speed: 3.6, jump: -15,
    specialName: 'Gelombang Bara', specialColor: '#ff6a00',
    taunt: 'Api tak pernah padam!',
  },
  tirta: {
    id: 'tirta',
    name: 'TIRTA',
    title: 'Pendekar Air',
    body: '#1f7a8c', dark: '#0f4a5c', light: '#4fc3d9', sash: '#bfefff',
    skin: '#d9a06f', crest: '#e8d27a', accent: '#2ec4e6',
    height: 106, width: 52, speed: 3.1, jump: -13.5,
    specialName: 'Arus Tirta', specialColor: '#22b8e0',
    taunt: 'Air selalu menemukan jalan.',
  },
};
