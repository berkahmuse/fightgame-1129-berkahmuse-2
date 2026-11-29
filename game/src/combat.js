// combat.js — hit resolution, projectiles, hit sparks and floating damage text.
// Pure fight logic: given two fighters it decides who gets hurt and how hard.

import { ARENA_LEFT, ARENA_RIGHT, GROUND_Y, MOVES } from './config.js';

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Combat {
  constructor() {
    this.projectiles = [];
    this.sparks = [];
    this.floaters = [];
    this.hitstop = 0;
    this.shake = 0;
  }

  reset() {
    this.projectiles = [];
    this.sparks = [];
    this.floaters = [];
    this.hitstop = 0;
    this.shake = 0;
  }

  spawnSpark(x, y, color, big) {
    const n = big ? 16 : 9;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (big ? 5.5 : 3.5) * (0.4 + Math.random() * 0.8);
      this.sparks.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
        life: big ? 16 : 10, max: big ? 16 : 10,
        color: Math.random() < 0.4 ? '#ffe066' : color, size: big ? 5 : 3.5,
      });
    }
    this.shake = Math.max(this.shake, big ? 7 : 3);
  }

  spawnFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 34 });
  }

  // Resolve one attacker's active attack box against the defender. Returns damage dealt.
  resolveAttack(att, def, onHit) {
    const box = att.attackBox;
    if (!box || att.moveHit) return 0;
    if (!boxesOverlap(box, def.bodyBox)) return 0;
    att.moveHit = true;
    const m = MOVES[att.move];
    const blocked = def.state === 'block' && def.facing === -att.facing;
    const dmg = def.takeHit(att.move, blocked);
    att.meter = Math.min(100, att.meter + m.meter);
    this.hitstop = Math.max(this.hitstop, blocked ? 3 : m.hitstop);
    const hx = def.x - def.facing * (def.def.width / 2);
    const hy = def.y - def.def.height * 0.62;
    if (blocked) {
      this.spawnSpark(hx, hy, '#9fd8ff', false);
      this.spawnFloater(hx, hy - 26, 'BLOCK', '#9fd8ff');
      onHit('block');
    } else {
      this.spawnSpark(hx, hy, att.def.accent, m.damage >= 13);
      this.spawnFloater(hx, hy - 26, `-${dmg}`, '#ffffff');
      onHit('hit', m.damage >= 13);
    }
    return dmg;
  }

  fireSpecial(att) {
    const dir = att.facing;
    this.projectiles.push({
      x: att.x + dir * 40, y: att.y - att.def.height * 0.6,
      vx: dir * 9, color: att.def.specialColor, owner: att.player,
      r: 15, life: 90,
    });
  }

  update(f1, f2, onHit) {
    if (this.hitstop > 0) { this.hitstop -= 1; return; }
    // Melee.
    this.resolveAttack(f1, f2, onHit);
    this.resolveAttack(f2, f1, onHit);
    // Specials launch when the startup finishes.
    for (const f of [f1, f2]) {
      if (f.state === 'attack' && f.move === 'special' && !f.moveHit && f.moveT === MOVES.special.startup) {
        f.moveHit = true;
        this.fireSpecial(f);
        onHit('special');
      }
    }
    // Projectiles.
    for (const p of this.projectiles) {
      p.x += p.vx;
      p.life -= 1;
      const target = p.owner === 1 ? f2 : f1;
      const hit = Math.abs(p.x - target.x) < target.def.width / 2 + p.r &&
        p.y > target.y - target.def.height && p.y < target.y;
      if (hit && target.state !== 'ko') {
        const blocked = target.state === 'block';
        const dmg = target.takeHit('special', blocked);
        this.spawnSpark(p.x, p.y, p.color, true);
        this.spawnFloater(p.x, p.y - 26, blocked ? 'BLOCK' : `-${dmg}`, blocked ? '#9fd8ff' : '#ffffff');
        this.hitstop = Math.max(this.hitstop, 7);
        onHit(blocked ? 'block' : 'hit', true);
        p.life = 0;
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < 1000);
    // Particles.
    for (const s of this.sparks) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life -= 1;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const f of this.floaters) { f.y -= 1.1; f.life -= 1; }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    if (this.shake > 0) this.shake *= 0.82;
    if (this.shake < 0.4) this.shake = 0;
    // Keep fighters inside the arena and apart.
    for (const f of [f1, f2]) {
      f.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, f.x));
    }
    const minGap = (f1.def.width + f2.def.width) / 2 - 6;
    const gap = f2.x - f1.x;
    if (Math.abs(gap) < minGap) {
      const push = (minGap - Math.abs(gap)) / 2;
      const dir = gap >= 0 ? 1 : -1;
      f1.x = Math.max(ARENA_LEFT, f1.x - push * dir);
      f2.x = Math.min(ARENA_RIGHT, f2.x + push * dir);
    }
    void GROUND_Y;
  }
}
