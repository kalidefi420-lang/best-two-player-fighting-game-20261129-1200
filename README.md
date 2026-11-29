# Ember Clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/kalidefi420-lang/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/kalidefi420-lang/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

An original two-player fighting game built for the make.fun bounty
**"Make the best two-player fighting game"** — https://make.fun/bounty/best-two-player-fighting-game-20261129-1200
($100, 50 places; ends Sun Nov 30, 2026, 3:30 PM Tehran).

## The game

**KORA the Ember Fox vs BRINE the Tide Turtle** on the Lantern Bridge.
Best-of-3 rounds, 60-second timer, health bars, meter, combos, hitstop,
screen shake, damage numbers, hit sparks, and synthesized WebAudio
sound + music. No network requests: the whole game is static files.

## Moves

Six moves with distinct reach and recovery: **jab, kick, sweep, uppercut,
fireball** (a ranged projectile) and a full-meter **Burst**. Block to cut
damage to chip. First to take two rounds wins the match.

## Controls

| | Player 1 — Kora | Player 2 — Brine |
|---|---|---|
| Move / Jump / Block | A / D, W, S | Arrow keys |
| Jab / Kick / Sweep | F / G / V | , / . / / |
| Uppercut | R | L |
| Fireball | H | K |
| Burst (full meter) | T | Shift or M |

**Enter** starts the match (and advances screens). **C** toggles a CPU
opponent for player 2. Mouse works on the menu buttons.

## Play it

Serve `game/` with any static HTTP server and open `game/index.html`
in desktop Chrome, for example:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` with
the vendored make.fun library. The four screenshots under `screenshots/`
are real renders of the game's own code in a browser.
