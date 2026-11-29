# Ember Clash — Duel di Jembatan Bambu

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/berkahmuse/fightgame-1129-berkahmuse-2/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/berkahmuse/fightgame-1129-berkahmuse-2/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

An original two-player fighting game for the [make.fun competition](https://make.fun/c/best-two-player-fighting-game-20261129-1200). Two pendekar — **Bara, Pendekar Api** and **Tirta, Pendekar Air** — duel on a bamboo bridge over a river at dusk. Best of 3 rounds, 60 seconds each.

## How to play

Open `game/index.html` via any static server (`node serve.ts` → http://localhost:8081) and click **MULAI DUEL**, or press Enter.

| | P1 — Bara | P2 — Tirta |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab (fast, short) | F | , |
| Heavy slash (slow, long) | G | . |
| Sweep kick (low) | V | / |
| Special (full meter) | H | Right Shift |

## Depth

- **Four moves with distinct reach and recovery**: jab (74px, 6 dmg), sweep (88px, 9 dmg, low), heavy (98px, 13 dmg, slow), special projectile (16 dmg, costs a full meter).
- **Meter** builds when you attack, land hits, or block — spend it on a fire/water wave projectile.
- **Block** negates damage (1 chip) and reads clearly with a blue shimmer; blocking the wrong way still hurts.
- **Feel**: hitstop freezes the action on every clean hit, sparks burst, damage numbers float, the screen shakes on heavies, and a K.O. ends the round in slow celebration.
- **Rounds**: best of 3, round pips above the health bars, timer decides a tied round by remaining health, then meter.

## Sound

All sound is synthesized live with WebAudio — a quiet pentatonic pluck loop, whooshes, thuds, block clinks and a K.O. boom. No audio files, no network requests.

## Layout

- `game/index.html` — the page; `game/src/` — one file per job: `config.js` (tuning), `fighter.js` (state machine), `combat.js` (hits, projectiles, sparks), `render.js` (stage, fighters, HUD), `input.js` (keyboard + mouse, buffered inputs), `audio.js` (synth), `shots.js` (staged screenshot scenes), `random.js` (seeded RNG), `main.js` (loop, phases, rounds).
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.
- `screenshots/` — 3 real renders of the game in a browser (title, mid-fight, K.O.).

## License

MIT — see [LICENSE](LICENSE).
