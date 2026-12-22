# clockmakers-last-hour

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/darkwiz99/clockmakers-last-hour/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/darkwiz99/clockmakers-last-hour/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

*Every clock in this room keeps a different lie — set three of them true and the door opens.*

A complete, original escape-room game for the make.fun bounty "Make the best
escape room game". One clockmaker's workshop, seen whole in a single frame,
drawn entirely with Canvas 2D vector code. No image or audio assets, no
network requests: open `game/index.html` in a desktop browser and play.

## How to play

- **Mouse:** click objects to explore them (49 hotspots, each with its own
  line; 18 of them record clues in the journal).
- **Inventory:** click an item to select it, then click where to use it.
  One pair combines (magnet + string).
- **Keys:** `H` hint, `J` journal, `Esc` close a close-up.
- **Timer:** 60:00 counting down, or relaxed mode with no timer.
  Wrong guesses cost 1:00 and unlock a tiered hint (gentle → explicit);
  asking for a hint costs 0:30.

## The three locks (one clue chain)

1. **Desk clock drawer** — the note and the great stopped clock agree:
   set the desk clock dial to **11:47** → brass key + loose gear.
2. **Music safe** — brass key opens the panel, fit the gear, crank the
   melody, play it back on the five piano keys (**3-1-4-2-5**, circled on
   the sheet music) → silver key + magnifying lens.
3. **The door** — silver key for the padlock, lens to read the carving,
   then set the three hanging clocks all to **12:00** so they chime as
   one; the cuckoo drops the gold key → escape at dawn.

Plus: 5 hidden coins (painting, vase, boot, floorboard+spoon,
under-cabinet magnet-and-string) that open a secret box, a clue journal,
synthesized sound (ticks, chimes, music-box melody), dust and lamplight,
and a final score.

## Four endings

- **Dawn Sprinter** — escape in under 15 minutes.
- **Clockmaker's Heir** — escape.
- **One Hour, Gone** — the timer runs out.
- **The Five-Coin Secret** — open the secret box, then escape.

## Source layout (one job per file)

- `game/index.html` — page shell.
- `game/src/data.js` — the countable room: 49 hotspots, 18 clues, 12 items.
- `game/src/main.js` — state, the three-lock chain, input, timer, endings.
- `game/src/render.js` — all vector drawing: room, HUD, close-ups, endings.
- `game/src/inventory.js` — click-to-use inventory and combining.
- `game/src/hints.js` — tiered hints per lock.
- `game/src/audio.js` — synthesized sound, no audio files.
- `tools/test-logic.mjs` — headless test that plays start → secret ending.
- `tools/shots.mjs` — renders the four screenshots from real game states
  (`?shot=room|clock|safe|escape` in `main.js` stages reachable states).

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests, no libraries: plain static files under `game/`, with keyboard and mouse controls. Hand it in with `node main.ts`, which copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
