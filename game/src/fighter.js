// fighter.js — one fighter's body, state machine and poses.
// States: idle, walk, jump, block, attack, hit, ko. Facing is always toward the foe.

import { GRAVITY, GROUND_Y, MOVES, WALK_SPEED } from './config.js';

export class Fighter {
  constructor(def, player, x) {
    this.def = def;
    this.player = player;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = player === 1 ? 1 : -1;
    this.hp = 100;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.move = null; // current MOVES key
    this.moveT = 0;
    this.moveHit = false;
    this.walkPhase = 0;
    this.blocking = false;
    this.roundsWon = 0;
    this.onGround = true;
    this.koPose = 0;
  }

  reset(x) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0; this.vy = 0;
    this.hp = 100; this.meter = 0;
    this.state = 'idle'; this.stateT = 0;
    this.move = null; this.moveT = 0; this.moveHit = false;
    this.blocking = false;
    this.facing = this.player === 1 ? 1 : -1;
    this.onGround = true;
    this.koPose = 0;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'ko';
  }

  get attackBox() {
    if (this.state !== 'attack' || !this.move) return null;
    const m = MOVES[this.move];
    if (this.moveT < m.startup || this.moveT >= m.startup + m.active) return null;
    const reach = this.move === 'special' ? 0 : m.range;
    if (reach === 0) return null;
    const front = this.x + this.facing * (this.def.width / 2);
    return {
      x: this.facing === 1 ? front : front - reach,
      y: this.move === 'sweep' ? this.y - 34 : this.y - this.def.height + 18,
      w: reach,
      h: this.move === 'sweep' ? 30 : 44,
    };
  }

  get bodyBox() {
    return {
      x: this.x - this.def.width / 2,
      y: this.y - this.def.height,
      w: this.def.width,
      h: this.def.height,
    };
  }

  startAttack(move) {
    if (this.busy || !this.onGround) return false;
    if (move === 'special' && this.meter < 100) return false;
    if (move === 'special') this.meter = 0;
    this.move = move;
    this.moveT = 0;
    this.moveHit = false;
    this.state = 'attack';
    this.stateT = 0;
    return true;
  }

  takeHit(move, blocked) {
    if (this.state === 'ko') return 0;
    const m = MOVES[move];
    if (blocked) {
      this.hp = Math.max(0, this.hp - 1);
      this.meter = Math.min(100, this.meter + 6);
      this.state = 'hit';
      this.stateT = 0;
      this.vx = this.facing * -2;
      return 1;
    }
    this.hp = Math.max(0, this.hp - m.damage);
    this.meter = Math.min(100, this.meter + m.meter * 0.5);
    this.state = 'hit';
    this.stateT = 0;
    this.vx = this.facing * -m.knock;
    if (this.hp <= 0) {
      this.state = 'ko';
      this.koPose = 0;
    }
    return m.damage;
  }

  // One frame of movement + state timers. `ctrl` is {left,right,jump,block,attack} or null.
  update(ctrl, foe) {
    this.facing = foe.x >= this.x ? 1 : -1;
    this.stateT += 1;
    if (this.state === 'ko') { this.koPose = Math.min(1, this.koPose + 0.06); this.applyPhysics(); return; }
    if (this.state === 'hit') {
      if (this.stateT > 12) { this.state = 'idle'; this.stateT = 0; }
      this.applyPhysics();
      return;
    }
    if (this.state === 'attack') {
      this.moveT += 1;
      const m = MOVES[this.move];
      if (this.moveT >= m.startup + m.active + m.recovery) {
        this.state = 'idle'; this.stateT = 0; this.move = null;
      }
      this.applyPhysics();
      return;
    }
    // Free state: walk / jump / block / idle.
    this.blocking = !!(ctrl && ctrl.block && this.onGround);
    const dir = ctrl ? (ctrl.right ? 1 : 0) - (ctrl.left ? 1 : 0) : 0;
    if (this.blocking) {
      this.vx = 0;
      this.state = 'block';
    } else if (dir !== 0) {
      this.vx = dir * WALK_SPEED * (this.def.speed / 3.4);
      this.state = 'walk';
      this.walkPhase += 0.28;
    } else {
      this.vx = 0;
      this.state = this.onGround ? 'idle' : 'jump';
    }
    if (ctrl && ctrl.jump && this.onGround) {
      this.vy = this.def.jump;
      this.onGround = false;
      this.state = 'jump';
    }
    if (ctrl && ctrl.attack) this.startAttack(ctrl.attack);
    this.applyPhysics();
  }

  applyPhysics() {
    this.x += this.vx;
    this.y += this.vy;
    if (!this.onGround) {
      this.vy += GRAVITY;
      if (this.y >= GROUND_Y) { this.y = GROUND_Y; this.vy = 0; this.onGround = true; }
    }
    this.vx *= 0.82;
    if (Math.abs(this.vx) < 0.05) this.vx = 0;
  }
}
