// main.js — game loop, phases, rounds and the timer. The entry point the page loads.
// Phases: title -> roundIntro -> fight -> roundEnd -> (next round | matchEnd).

import { ARENA_LEFT, ARENA_RIGHT, FIGHTERS, GROUND_Y, ROUND_TIME, ROUNDS_TO_WIN, VIEW_H, VIEW_W } from './config.js';
import { Fighter } from './fighter.js';
import { Combat } from './combat.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { AudioEngine } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || '1');

export class Game {
  constructor() {
    this.input = new Input(canvas);
    this.renderer = new Renderer(canvas);
    this.audio = new AudioEngine();
    this.combat = new Combat();
    this.f1 = new Fighter(FIGHTERS.bara, 1, 360);
    this.f2 = new Fighter(FIGHTERS.tirta, 2, 600);
    this.phase = 'title';
    this.round = 1;
    this.timer = ROUND_TIME;
    this.roundBanner = '';
    this.roundSub = '';
    this.matchWinner = null;
    this.phaseT = 0;
    this.frame = 0;
    this.last = performance.now();
    this.shotMode = !!shotName;
    if (this.shotMode) {
      applyShot(this, shotName, shotSeed);
      this.phaseT = 0;
    }
  }

  startMatch() {
    this.f1.roundsWon = 0;
    this.f2.roundsWon = 0;
    this.round = 1;
    this.startRound();
  }

  startRound() {
    this.f1.reset(360);
    this.f2.reset(600);
    this.combat.reset();
    this.timer = ROUND_TIME;
    this.phase = 'roundIntro';
    this.phaseT = 0;
  }

  endRound(winner, reason) {
    winner.roundsWon += 1;
    this.phase = 'roundEnd';
    this.phaseT = 0;
    if (reason === 'ko') {
      this.roundBanner = 'K.O.!';
      this.audio.koBoom();
    } else {
      this.roundBanner = 'WAKTU HABIS!';
    }
    this.roundSub = `${winner.def.name} memenangkan ronde ${this.round}`;
    this.roundWinner = winner;
  }

  endMatch() {
    this.matchWinner = this.f1.roundsWon > this.f2.roundsWon ? this.f1 : this.f2;
    this.phase = 'matchEnd';
    this.phaseT = 0;
    this.audio.stopMusic();
  }

  readControls(player) {
    const input = this.input;
    const left = input.held(player, 'left');
    const right = input.held(player, 'right');
    const jump = input.held(player, 'jump');
    const block = input.held(player, 'block');
    let attack = null;
    for (const move of ['jab', 'heavy', 'sweep', 'special']) {
      if (input.consumeBuffered(player, move)) { attack = move; break; }
    }
    return { left, right, jump, block, attack };
  }

  update(dt) {
    this.frame += 1;
    this.phaseT += 1;
    if (this.shotMode) {
      // Staged scene: hold the pose and the sparks exactly as staged; never advance the fight.
      return;
    }
    const click = this.input.consumeClick();
    if (click) this.audio.ensure();
    if (this.phase === 'title') {
      if (click && click.x >= 380 && click.x <= 580 && click.y >= 396 && click.y <= 448) {
        this.audio.ensure();
        this.audio.startMusic();
        this.startMatch();
      } else if (this.input.consumeAnyKey() && this.input.down.has('Enter')) {
        this.audio.ensure();
        this.audio.startMusic();
        this.startMatch();
      }
      return;
    }
    if (this.phase === 'matchEnd') {
      if ((click && click.x >= 380 && click.x <= 580 && click.y >= 336 && click.y <= 388) ||
          this.input.down.has('KeyR')) {
        this.audio.startMusic();
        this.startMatch();
      }
      return;
    }
    if (this.phase === 'roundIntro') {
      if (this.phaseT > 90) this.phase = 'fight';
      return;
    }
    if (this.phase === 'roundEnd') {
      if (this.phaseT > 150) {
        if (this.roundWinner.roundsWon >= ROUNDS_TO_WIN) this.endMatch();
        else { this.round += 1; this.startRound(); }
      }
      return;
    }
    // Fight phase.
    this.input.tick();
    const c1 = this.readControls(1);
    const c2 = this.readControls(2);
    const onHit = (kind, hard) => {
      if (kind === 'hit') this.audio.thud(!!hard);
      if (kind === 'block') this.audio.clink();
      if (kind === 'special') this.audio.whoosh();
    };
    // Attack button presses also trigger a whoosh on startup.
    for (const [f, c] of [[this.f1, c1], [this.f2, c2]]) {
      if (c.attack && (c.attack === 'jab' || c.attack === 'heavy' || c.attack === 'sweep')) this.audio.whoosh();
      void f;
    }
    if (this.combat.hitstop <= 0) {
      this.f1.update(c1, this.f2);
      this.f2.update(c2, this.f1);
      this.timer -= dt;
    }
    this.combat.update(this.f1, this.f2, onHit);
    // Round end by KO or by time.
    if (this.f1.hp <= 0 || this.f2.hp <= 0) {
      const winner = this.f1.hp <= 0 ? this.f2 : this.f1;
      this.endRound(winner, 'ko');
      return;
    }
    if (this.timer <= 0) {
      this.timer = 0;
      const winner = this.f1.hp === this.f2.hp
        ? (this.f1.meter >= this.f2.meter ? this.f1 : this.f2)
        : (this.f1.hp > this.f2.hp ? this.f1 : this.f2);
      this.endRound(winner, 'time');
    }
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.update(dt);
    this.renderer.render(this, dt);
    requestAnimationFrame((t) => this.loop(t));
  }

  start() {
    requestAnimationFrame((t) => this.loop(t));
  }
}

export const game = new Game();
game.start();
// Debug/testing hook: lets automated checks read the live fight state.
window.__game = game;

// Keep the linter honest about the arena constants the loop relies on.
void ARENA_LEFT; void ARENA_RIGHT; void GROUND_Y; void VIEW_W; void VIEW_H;
