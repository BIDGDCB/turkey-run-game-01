# Turkey Run — Escape Thanksgiving Dinner! 🦃

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/BIDGDCB/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/BIDGDCB/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)



A complete, original turkey escape game for the [make.fun turkey-run-game-01 competition](https://make.fun/c/turkey-run-game-01). You are a turkey on Thanksgiving morning, and the farmer has plans for you. Outrun him through the farmyard, the barnyard and the kitchen — jump the ovens, fences and hay bales, duck the swinging carving knives, dodge the falling ones, grab corn for points — and run 1000 metres to freedom. Three stumbles and you are dinner.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network requests, no build step.

- **Space / ↑ / W** or **click** — jump
- **↓ / S** — duck under the swinging carving knives
- **P** — pause · **M** — mute
- Collect corn (+25), golden feathers push the farmer back a step
- 3 stumbles and the farmer catches you · reach 1000 m and you escape

## What is in here

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `game/index.html` + `game/style.css` — the page
- `game/src/main.js` — boot, keyboard/mouse/touch input, game loop, `?shot=` screenshot presets
- `game/src/game.js` — game states (title / play / paused / caught / escaped), physics, spawning, collisions, HUD, the three stages
- `game/src/art.js` — all art drawn with canvas paths: the turkey, the farmer, the oven, the carving knives, corn, the farm and kitchen scenery
- `game/src/audio.js` — all sound synthesized with WebAudio: gobbles, jumps, corn pickups, the farmer's footsteps, a sad caught sting, an escape fanfare and a music loop
- `screenshots/` — real renders of the game's own code: title, a run in play, caught, escaped
- `serve.ts` — tiny static server for local play-testing (`node serve.ts`, then http://localhost:8080)

## License

MIT — see [LICENSE](LICENSE).
