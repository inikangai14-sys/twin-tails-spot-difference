# Twin Tails — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/inikangai14-sys/twin-tails-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/inikangai14-sys/twin-tails-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A cozy spot-the-difference game built for the
[make.fun spot-the-difference bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400).
Two near-identical, hand-painted-by-code scenes sit side by side; click
what changed on either twin before the clock runs out. Miso, an orange
cat with strong opinions, supervises every level and reacts to each find.

## Play

Open `game/index.html` in a desktop browser — no build step, no network,
everything runs offline from this folder. Or serve it:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

## How it plays

- **Three scenes, rising difficulty:** Sunny Village (9 differences),
  Harbor at Dusk (10) and Starlight Camp (11), each fully procedural
  canvas art with seeded detail so both twins match except where designed.
- **Fair, varied changes:** missing objects, recolours, moved items and
  changed expressions — never invisible pixel edits.
- **Feel:** pulsing marker rings on both twins, particle bursts, floating
  score, streak multiplier, a shrinking hint ring (limited hints), and a
  wrong-click penalty of 5 seconds with a shake and a red ripple.
- **Pressure:** countdown timer with a draining bar, star rating on the
  win card, and Miso's speech bubble narrating your hunt.
- **Sound:** tiny WebAudio synth chimes, thuds and a win arpeggio — no
  audio files. Keys: `H` hint, `R` restart, `M` mute, `1`–`3` levels.

## Source layout

| File | Job |
| --- | --- |
| `game/src/scenes.js` | Procedural painting of the three scenes and Miso |
| `game/src/differences.js` | The hidden changes and click targeting |
| `game/src/levels.js` | Level catalogue and difficulty settings |
| `game/src/render.js` | Frames, markers, particles, hint ring |
| `game/src/hud.js` | Top/bottom bars, win card, level select |
| `game/src/input.js` | Pointer and keyboard routing |
| `game/src/audio.js` | WebAudio sound effects |
| `game/src/main.js` | Game state, clock and rules |
| `main.ts` | Hands `game/` + `screenshots/` in with a dossier |

## Hand-in check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies the game and screenshots to `out/` and writes `out/dossier.json`.

Built for [make.fun](https://make.fun). MIT licensed — see `LICENSE`.
