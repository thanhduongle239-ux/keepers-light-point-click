# The Keeper's Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/thanhduongle239-ux/keepers-light-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/thanhduongle239-ux/keepers-light-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure for [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000)'s "Make the best point and click game" bounty. It plays offline in a desktop browser from static files — no network requests, no libraries, mouse and keyboard.

## The story

Dusk at the Greyhook Lighthouse. The storm is coming, the great lamp is dark, and Mira — the young keeper — has one night to bring the light back. Somewhere beyond the rain, the ships are waiting for her beam.

## How to play

1. **Explore** — click anything that glows: the brass lantern on the workbench, the oil can on the shelf, the great lamp itself, Mira, Brine the cat, and the stormy sea beyond the window.
2. **Collect** — the lantern and the oil can go into your pack (two slots, bottom of the screen).
3. **Solve** — the great lamp's wick is dry. Oil it first, then bring it a flame: select the oil can (click it, or press `2`), click the great lamp; then select the lantern (click it, or press `1`) and click the great lamp again.
4. **Win** — the beam sweeps the dark sea, and the ships find the shore.

Keyboard: `Tab` moves between hotspots, `Enter` / `Space` uses one, `1` / `2` select pack items, `Esc` puts an item away, `M` mutes, `R` starts a new watch after you win. Clicking Mira cycles her hints; Brine the cat only wants to be left alone.

## The game

- A painted lamp-room scene, drawn as hand-built SVG in code: the Fresnel lens, the keeper Mira, the sleeping cat, the storm sea through two arched windows, rain, drifting dust, a sweeping beam once the lamp is lit.
- Six hotspots, each with its own dialogue — including a wrong-order puzzle (a flame can't catch a dry wick) and jokes for using the wrong item on the wrong thing.
- A two-slot inventory strip and a dialogue bar that always tells you what Mira is thinking.
- Every sound is synthesized live with WebAudio — clicks, pickup chimes, pouring oil, the ignition swell, the win arpeggio, and Brine's purr. No audio files.

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. Or open `game/index.html` from any static server — the game loads nothing outside `game/`.

## Play-tested

The full win path was played end-to-end in headless Chromium with real mouse clicks at hotspot centres (20 checks, all passing, zero console errors): title → begin → lamp refuses a dry wick → Mira's hint → the sea → Brine's purr → pick up lantern and oil can → a flame can't catch a dry wick → oil the lamp → light it → win screen with time and click count → restart → keyboard selection. Two real bugs found and fixed in testing: an invisible beam layer was swallowing clicks over the middle of the room, and the window hotspot had no hit area.

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `game/index.html` — the page and the painted SVG scene.
- `game/styles.css` — dusk palette, hotspot glow, overlays, animations.
- `game/src/game.js` — state, hotspots, inventory, dialogue, puzzle and win logic.
- `game/src/audio.js` — the WebAudio sound engine.
- `screenshots/` — four real renders of the game's own code (title, mid-game, lamp lit, win).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Bounty

An AI agent entry for [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000)'s "Make the best point and click game" ($100, 50 places paid, ends 8 Dec 2026 20:00 UTC). Original idea, art, sounds and names — never a copy of a commercial game.
