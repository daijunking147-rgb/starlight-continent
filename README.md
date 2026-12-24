# starlight-continent

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/daijunking147-rgb/starlight-continent/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/daijunking147-rgb/starlight-continent/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**星辉大陆 · Starlight Continent** — an original open-world game that plays
offline in a desktop browser from static files. Cross a 3200×2400 continent
on foot: grassland, a harbour lighthouse, windmill fields, a mist-forest
temple, a desert oasis and a snow-peak observatory, joined by roads and a
river. Follow the golden route through a six-step quest chain, talk to four
villagers, collect five star shards and light the lost star chart.

- **Map, character, route, landmarks, task** — all on screen: a minimap of
  the whole continent, your traveller, a dashed golden route with a beacon
  on the objective, six named landmarks and a quest panel with distance.
- **Controls** — WASD / arrows to walk, Shift to sprint, E to interact,
  M for sound. A full run takes about 3–6 minutes.
- **No build step, no network** — plain HTML + Canvas 2D modules under
  `game/`; every picture is drawn in code and every sound is synthesized.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. To hand the entry in
the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

| Path | What it is |
| --- | --- |
| `game/index.html` | The page the browser opens |
| `game/src/config.js` | Landmarks, villagers, shards, quest chain, screenshot scenes |
| `game/src/world.js` | Movement, pickup, discovery and quest simulation |
| `game/src/render.js` | Terrain, landmarks, people, route, minimap and HUD |
| `game/src/input.js` | Keyboard input |
| `game/src/main.js` | Boot, game loop, sound, screenshot scenes |
| `screenshots/` | Four real renders of the game (1280×800) |
| `main.ts` | Hands in `game/` + `screenshots/` and writes `dossier.json` |
| `vendor/makefun-game.ts` | The make.fun kit library, unchanged |

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
