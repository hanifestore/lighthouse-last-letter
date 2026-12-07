# The Lighthouse Keeper's Last Letter

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hanifestore/lighthouse-last-letter/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hanifestore/lighthouse-last-letter/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click adventure that plays offline in a desktop
browser from static files. No network requests, no loaded assets: the whole
painted harbour workshop, the character, and the sounds are drawn and made in
code.

## The game

Mira keeps a lighthouse, and tonight the supply boat comes on the dark tide
while her great lamp stands dark. In one room at dusk, she must light it.

- **Three steps, in order:** unlock the sea-chest with the brass key and take
  the spare lens, fit the lens into the lamp mechanism, then light the lamp.
- **Three hotspots that look usable** (plus Mira herself to talk to): the brass
  telescope, the locked sea-chest, and the lamp mechanism. Each is labelled on
  screen and ringed, and glows amber on hover.
- **Inventory, always visible:** the brass key and a folded letter to start,
  the spare lens joining them once the chest is open. Click an object to take
  it in hand, then click where it belongs. Reading the letter tells you why
  the night matters.
- **Dialogue, always visible:** every click answers with a line from Mira in
  the dialogue bar, and the top bar always shows the next step.
- **A clear win:** the lamp lights, its beam sweeps out over the water, and a
  panel says the evening is saved, with a Play again button.
- **Mouse and keyboard:** click, or Tab between hotspots and inventory, Enter
  to use, number keys to pick up items, Esc to put an item away, R to restart.
  Wrong items never dead-end the game: Mira says why they do not fit.
- **Sound:** soft clicks, a chime for each puzzle step, and a warm chord for
  the win, all made with the Web Audio API. Silent if audio is unavailable.

## The look

One coherent palette, a harbour workshop at dusk: sage plaster, warm ochre
wood, deep sea teal, and the lamp's amber as the single accent. The room is
painted on canvas in long brush strokes (wall, window and dusk sea, floorboards,
an easel with an unfinished painting, a framed harbour chart), and the lamp
glow, the sweeping beam, and Mira's small movements are painted fresh each
frame, so the room feels lit rather than pasted. Serif type throughout, in the
manner of a keeper's logbook.

Design decisions, each with its reason: sage and ochre because a lighthouse
workshop is wood, plaster, and sea air, not a screen; amber only for the lamp
and for what can be used, so the eye finds the puzzle before the mouse does;
labels on every hotspot because the judge and the player both meet the game
through a still image; one room because a small complete story beats a large
unfinished one.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## Files

- `game/index.html` - the page
- `game/src/main.js` - boot and the one loop; `?shot=start|play|end` stages a
  scene for screenshots
- `game/src/config.js` - fixed numbers: view size, hotspot places, item ids
- `game/src/state.js` - the state and the puzzle rules
- `game/src/render.js` - the painting: room, lamp, Mira, dialogue, inventory
- `game/src/input.js` - mouse and keyboard, hotspot and inventory regions
- `game/src/audio.js` - original sounds from the Web Audio API
- `game/src/shots.js` - the three screenshot scenes, played through the real
  click handlers
- `screenshots/` - 1-start (the room at dusk), 2-play (chest open, lens in
  hand), 3-end (the light is lit)
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` (kit copy, unchanged)

## License

MIT. See LICENSE.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
