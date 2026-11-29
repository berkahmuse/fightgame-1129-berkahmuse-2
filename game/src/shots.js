// shots.js — deterministic staged scenes for screenshots (?shot=start|play|end&seed=N).
// The game itself is unchanged; this only poses the fighters and the HUD for the camera.

import { makeRng } from './random.js';

export function applyShot(game, shot, seed) {
  const rng = makeRng(seed || 1);
  void rng;
  game.combat.reset();
  if (shot === 'start') {
    game.phase = 'title';
    return;
  }
  game.phase = 'fight';
  game.timer = 60;
  if (shot === 'play') {
    // Mid-fight: both healthy-ish, Bara mid-heavy-swing, Tirta blocking, sparks flying.
    game.f1.reset(400);
    game.f2.reset(560);
    game.f1.hp = 78;
    game.f2.hp = 64;
    game.f1.meter = 82;
    game.f2.meter = 100;
    game.f1.startAttack('heavy');
    game.f1.moveT = 9; // arm raised, just before the swing lands: the hit never resolves in a still
    game.f2.state = 'block';
    game.f2.blocking = true;
    game.combat.spawnSpark(520, 340, '#ff6a00', true);
    game.combat.spawnFloater(520, 300, '-13', '#ffffff');
    game.combat.spawnSpark(430, 380, '#ffcf3d', false);
    return;
  }
  if (shot === 'end') {
    // Round over: Tirta knocked out, Bara wins the round, K.O. banner moment.
    game.f1.reset(420);
    game.f2.reset(600);
    game.f1.hp = 41;
    game.f2.hp = 0;
    game.f1.meter = 100;
    game.f1.roundsWon = 1;
    game.f2.state = 'ko';
    game.f2.koPose = 1;
    game.phase = 'roundEnd';
    game.roundBanner = 'K.O.!';
    game.roundSub = 'Bara memenangkan ronde ini';
    game.combat.spawnSpark(600, 330, '#22b8e0', true);
    game.combat.spawnSpark(560, 380, '#ffd27a', true);
    return;
  }
  // Unknown shot: plain fight.
  game.f1.reset(360);
  game.f2.reset(600);
}
