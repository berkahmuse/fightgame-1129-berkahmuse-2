// render.js — everything the eye sees: dusk stage, two distinct fighters, HUD, sparks.
// All art is drawn in code; there are no image assets.

import { ARENA_LEFT, ARENA_RIGHT, GROUND_Y, MOVES, VIEW_H, VIEW_W } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
  }

  drawStage(ctx, t) {
    // Dusk sky.
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    sky.addColorStop(0, '#2b1a4d');
    sky.addColorStop(0.45, '#7a2d5e');
    sky.addColorStop(0.72, '#e8703a');
    sky.addColorStop(1, '#3a1526');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Sun.
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath(); ctx.arc(700, 190, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,122,0.25)';
    ctx.beginPath(); ctx.arc(700, 190, 70, 0, Math.PI * 2); ctx.fill();
    // Mountains.
    ctx.fillStyle = '#3d2350';
    ctx.beginPath();
    ctx.moveTo(0, 330); ctx.lineTo(140, 210); ctx.lineTo(280, 330);
    ctx.lineTo(420, 190); ctx.lineTo(580, 330); ctx.lineTo(720, 230);
    ctx.lineTo(880, 330); ctx.lineTo(960, 260); ctx.lineTo(960, 400); ctx.lineTo(0, 400);
    ctx.closePath(); ctx.fill();
    // River with moving shimmer.
    ctx.fillStyle = '#274b63';
    ctx.fillRect(0, 330, VIEW_W, 122);
    ctx.strokeStyle = 'rgba(255,190,120,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = 350 + i * 20;
      ctx.beginPath();
      for (let x = 0; x <= VIEW_W; x += 24) {
        const yy = y + Math.sin((x + t * 40 + i * 90) / 60) * 3;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // Bamboo bridge deck.
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
    ctx.fillStyle = '#a9743a';
    for (let x = 0; x < VIEW_W; x += 46) ctx.fillRect(x, GROUND_Y, 40, 14);
    ctx.fillStyle = '#5d3a17';
    ctx.fillRect(0, GROUND_Y + 14, VIEW_W, 4);
    // Bridge ropes and posts.
    ctx.strokeStyle = '#c9a35f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 396); ctx.lineTo(VIEW_W, 396); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 420); ctx.lineTo(VIEW_W, 420); ctx.stroke();
    ctx.fillStyle = '#6b4423';
    for (const x of [40, 300, 560, 820, 930]) ctx.fillRect(x - 5, 392, 10, 74);
    // Paper lanterns, gently swaying.
    this.drawLantern(ctx, 150, 402, Math.sin(t * 1.4) * 4, '#ff5a3c');
    this.drawLantern(ctx, 810, 402, Math.sin(t * 1.4 + 2) * 4, '#ffb03a');
    // Arena edge markers.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(ARENA_LEFT - 2, GROUND_Y - 4, 3, 18);
    ctx.fillRect(ARENA_RIGHT - 1, GROUND_Y - 4, 3, 18);
  }

  drawLantern(ctx, x, y, sway, color) {
    ctx.save();
    ctx.translate(x + sway, y);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -14); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,180,0.85)';
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(-7, -21, 14, 4);
    ctx.fillRect(-7, 17, 14, 4);
    ctx.restore();
  }

  drawFighter(ctx, f, t) {
    const d = f.def;
    const w = d.width;
    const h = d.height;
    const x = f.x;
    const y = f.y;
    const dir = f.facing;
    ctx.save();
    ctx.translate(x, y);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 4, w * 0.62, 6, 0, 0, Math.PI * 2); ctx.fill();
    if (f.state === 'ko') {
      ctx.rotate(dir * -1.45 * f.koPose);
      ctx.translate(0, -h * 0.12);
    } else {
      // Idle bob / walk bounce.
      const bob = f.state === 'walk' ? Math.abs(Math.sin(f.walkPhase)) * -4 : Math.sin(t * 2.4 + f.player) * -1.5;
      ctx.translate(0, bob);
    }
    const lean = f.state === 'hit' ? dir * -0.22 : f.state === 'block' ? dir * -0.1 : 0;
    ctx.rotate(lean);
    const top = -h;
    // Legs.
    ctx.fillStyle = d.dark;
    const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;
    const crouch = (f.state === 'block' || (f.state === 'attack' && f.move === 'sweep')) ? 10 : 0;
    ctx.fillRect(-w * 0.32 + step * 0.4, -34 + crouch, 11, 34 - crouch);
    ctx.fillRect(w * 0.32 - 11 - step * 0.4, -34 + crouch, 11, 34 - crouch);
    // Sweep: one leg stretched low.
    if (f.state === 'attack' && f.move === 'sweep') {
      ctx.fillStyle = d.dark;
      ctx.fillRect(dir > 0 ? 0 : -58, -16, 58, 11);
    }
    // Torso (robe) with sash.
    ctx.fillStyle = d.body;
    roundRect(ctx, -w / 2, top + 34 + crouch * 0.5, w, 62 - crouch * 0.5, 9);
    ctx.fill();
    ctx.fillStyle = d.sash;
    ctx.fillRect(-w / 2, top + 62, w, 7);
    ctx.fillStyle = d.light;
    ctx.fillRect(-w / 2 + 6, top + 38, 6, 52);
    // Arms.
    ctx.fillStyle = d.skin;
    if (f.state === 'block') {
      // Forearms crossed in front.
      ctx.fillRect(dir > 0 ? 2 : -w + 4, top + 44, w - 8, 10);
      ctx.fillRect(dir > 0 ? 2 : -w + 4, top + 56, w - 8, 10);
    } else if (f.state === 'attack' && f.move === 'jab') {
      const ext = Math.min(1, f.moveT / MOVES.jab.startup) * 34;
      ctx.fillRect(dir > 0 ? w / 2 - 4 : -w / 2 - ext, top + 46, w / 2 + ext, 10);
    } else if (f.state === 'attack' && f.move === 'heavy') {
      const raise = f.moveT < MOVES.heavy.startup ? -26 : 8;
      ctx.fillRect(dir > 0 ? w / 2 - 6 : -w / 2 - 4, top + 30 + raise, 34, 10);
      ctx.fillStyle = d.light;
      ctx.fillRect(dir > 0 ? w / 2 + 24 : -w / 2 - 34, top + 24 + raise, 12, 30);
    } else if (f.state === 'attack' && f.move === 'special') {
      ctx.fillRect(dir > 0 ? w / 2 - 4 : -w / 2 - 30, top + 44, 34, 10);
      ctx.fillRect(dir > 0 ? w / 2 - 4 : -w / 2 - 30, top + 58, 34, 10);
    } else {
      // Guard arms.
      ctx.fillRect(dir > 0 ? w / 2 - 8 : -w / 2 - 2, top + 48, 14, 10);
      ctx.fillRect(dir > 0 ? w / 2 - 8 : -w / 2 - 2, top + 62, 14, 10);
    }
    // Head.
    const hy = top + 22 + crouch * 0.4;
    ctx.fillStyle = d.skin;
    ctx.beginPath(); ctx.arc(0, hy, 15, 0, Math.PI * 2); ctx.fill();
    // Eyes (angry, looking at foe).
    ctx.fillStyle = '#1c0f0a';
    ctx.fillRect(dir * 4 - 2, hy - 3, 7, 3);
    // Headband tails.
    ctx.fillStyle = d.accent;
    ctx.fillRect(-dir * 12 - 3, hy - 12, 16, 4);
    // Distinct silhouette: Bara's flame crest, Tirta's wide caping hat.
    if (d.id === 'bara') {
      ctx.fillStyle = d.crest;
      ctx.beginPath();
      ctx.moveTo(-12, hy - 10);
      ctx.lineTo(-6, hy - 30 - Math.sin(t * 5) * 3);
      ctx.lineTo(0, hy - 14);
      ctx.lineTo(6, hy - 28);
      ctx.lineTo(12, hy - 10);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = d.crest;
      ctx.beginPath(); ctx.ellipse(0, hy - 12, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a35f';
      ctx.beginPath(); ctx.ellipse(0, hy - 13, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Block shimmer.
    if (f.state === 'block') {
      ctx.strokeStyle = 'rgba(160,220,255,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(dir * (w / 2 + 8), top + 52, 26, -1.2, 1.2); ctx.stroke();
    }
    ctx.restore();
  }

  drawProjectile(ctx, p, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const pulse = 1 + Math.sin(t * 14) * 0.12;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(0, 0, p.r * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(0, 0, p.r * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-p.vx * 2.4, 0); ctx.lineTo(-p.vx * 0.6, 0); ctx.stroke();
    ctx.restore();
  }

  drawSparks(ctx, sparks) {
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.max);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  drawFloaters(ctx, floaters) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px system-ui, sans-serif';
    for (const f of floaters) {
      ctx.globalAlpha = Math.min(1, f.life / 18);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  healthBar(ctx, x, y, w, hp, color, flip) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, x - 2, y - 2, w + 4, 20, 5); ctx.fill();
    const frac = Math.max(0, hp / 100);
    const bw = w * frac;
    ctx.fillStyle = color;
    if (flip) roundRect(ctx, x + w - bw, y, bw, 16, 4);
    else roundRect(ctx, x, y, bw, 16, 4);
    ctx.fill();
    // Damage ghost (white segment showing recent loss) is skipped for clarity.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 4) * i, y);
      ctx.lineTo(x + (w / 4) * i, y + 16);
      ctx.stroke();
    }
  }

  drawHud(ctx, game) {
    const { f1, f2 } = game;
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillStyle = '#ffd27a';
    ctx.fillText('BARA', 34, 44);
    ctx.fillText('Pendekar Api', 34, 64);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7fe3f5';
    ctx.fillText('TIRTA', 926, 44);
    ctx.fillText('Pendekar Air', 926, 64);
    this.healthBar(ctx, 34, 74, 330, f1.hp, '#ff5a3c', false);
    this.healthBar(ctx, 596, 74, 330, f2.hp, '#22b8e0', true);
    // Timer.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath(); ctx.arc(480, 82, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(0, Math.ceil(game.timer))), 480, 92);
    // Round pips.
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < f1.roundsWon ? '#ffc233' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(380 + i * 18, 40, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < f2.roundsWon ? '#ffc233' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(562 + i * 18, 40, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.textAlign = 'center';
    ctx.fillText(`ROUND ${game.round}`, 480, 34);
    // Special meters.
    this.meterBar(ctx, 34, 100, f1.meter, '#ff7a3c', false);
    this.meterBar(ctx, 596, 100, f2.meter, '#22b8e0', true);
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = f1.meter >= 100 ? '#ffd27a' : 'rgba(255,255,255,0.6)';
    ctx.fillText(f1.meter >= 100 ? 'SPECIAL READY — H!' : 'SPECIAL', 34, 122);
    ctx.textAlign = 'right';
    ctx.fillStyle = f2.meter >= 100 ? '#ffd27a' : 'rgba(255,255,255,0.6)';
    ctx.fillText(f2.meter >= 100 ? 'SPECIAL READY — SHIFT!' : 'SPECIAL', 926, 122);
    // Move hints at the bottom during the fight.
    if (game.phase === 'fight') {
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.textAlign = 'center';
      ctx.fillText('P1: A/D gerak · W lompat · S block · F jab · G heavy · V sweep · H special', 480, 520);
      ctx.fillText('P2: ←/→ gerak · ↑ lompat · ↓ block · , jab · . heavy · / sweep · Shift special', 480, 504);
    }
  }

  meterBar(ctx, x, y, meter, color, flip) {
    const w = 330;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, x - 2, y - 2, w + 4, 10, 4); ctx.fill();
    const bw = (w * meter) / 100;
    ctx.fillStyle = meter >= 100 ? '#ffd27a' : color;
    if (flip) roundRect(ctx, x + w - bw, y, bw, 6, 3);
    else roundRect(ctx, x, y, bw, 6, 3);
    ctx.fill();
  }

  drawBanner(ctx, text, sub, color) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 200, VIEW_W, 120);
    ctx.fillStyle = color;
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(text, 480, 262);
    if (sub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(sub, 480, 300);
    }
    ctx.restore();
  }

  drawTitle(ctx, t) {
    ctx.fillStyle = 'rgba(10,4,18,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'bold 76px system-ui, sans-serif';
    ctx.fillText('EMBER CLASH', 480, 168 + Math.sin(t * 1.6) * 3);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('Duel di Jembatan Bambu', 480, 208);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('BARA, Pendekar Api  —  lawan  —  TIRTA, Pendekar Air', 480, 252);
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('P1: A/D gerak · W lompat · S block · F jab · G heavy · V sweep · H special', 480, 312);
    ctx.fillText('P2: ←/→ gerak · ↑ lompat · ↓ block · , jab · . heavy · / sweep · Shift special', 480, 338);
    ctx.fillText('Best of 3 · 60 detik per ronde · isi meter dengan menyerang, lalu lepaskan special', 480, 366);
    // Start button.
    ctx.fillStyle = '#ff5a3c';
    roundRect(ctx, 380, 396, 200, 52, 10); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('MULAI DUEL', 480, 430);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('Klik tombol atau tekan Enter — dua pemain, satu keyboard', 480, 478);
  }

  drawMatchEnd(ctx, game) {
    ctx.fillStyle = 'rgba(10,4,18,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    const winner = game.matchWinner;
    ctx.fillStyle = winner.def.accent;
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(`${winner.def.name} MENANG!`, 480, 220);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(winner.def.taunt, 480, 262);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Skor ronde: Bara ${game.f1.roundsWon} — ${game.f2.roundsWon} Tirta`, 480, 300);
    ctx.fillStyle = '#ff5a3c';
    roundRect(ctx, 380, 336, 200, 52, 10); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('MAIN LAGI', 480, 369);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('Klik tombol atau tekan R', 480, 420);
  }

  render(game, dt) {
    this.time += dt;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    if (game.combat.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * game.combat.shake, (Math.random() - 0.5) * game.combat.shake);
    }
    this.drawStage(ctx, this.time);
    if (game.phase !== 'title') {
      this.drawFighter(ctx, game.f1, this.time);
      this.drawFighter(ctx, game.f2, this.time);
      for (const p of game.combat.projectiles) this.drawProjectile(ctx, p, this.time);
      this.drawSparks(ctx, game.combat.sparks);
      this.drawFloaters(ctx, game.combat.floaters);
      this.drawHud(ctx, game);
    }
    ctx.restore();
    if (game.phase === 'title') this.drawTitle(ctx, this.time);
    if (game.phase === 'roundIntro') {
      this.drawBanner(ctx, `ROUND ${game.round}`, game.round === 1 ? 'Bara vs Tirta — bersiap!' : 'Ronde berikutnya!', '#ffd27a');
    }
    if (game.phase === 'roundEnd') {
      this.drawBanner(ctx, game.roundBanner, game.roundSub, '#ff5a3c');
    }
    if (game.phase === 'matchEnd') this.drawMatchEnd(ctx, game);
  }
}
