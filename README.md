# Make the best fishing game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ferdizi/best-fishing-game-20261213-1200-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ferdizi/best-fishing-game-20261213-1200-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entry for the make.fun bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## Dawncatch Lake

A bright, complete fishing game on a canvas. You fish a lake from dawn to
dusk: cast into shallow, mid-water or deep zones, hook the instant the
bobber dips, then fight the fish on a tension line. Sell the catch, spend
the gold in the lakeside shop, and fill the catch log book across twelve
invented species, from the Pebble Minnow to the legendary Aurora Koi.

## How to play

- **Aim** with the mouse or the LEFT / RIGHT arrow keys. The dotted arc
  shows where the cast will land, and which depth zone that is.
- **Cast**: hold SPACE or the mouse button to charge the power meter,
  release to throw. Farther casts reach deeper water and rarer fish.
- **Hook**: watch the bobber. Nibbles tease you; when it dips with a red
  "!", press SPACE or click at once. Fast reactions grade PERFECT and
  improve your odds and the fish's size.
- **Reel**: hold to reel in, release to ease off. Keep the tension needle
  in the green zone. Fish surge in bursts - reeling through a surge
  strains the line, and too long in the red snaps it. Too slack and the
  fish shakes free.
- **Catch card**: every landed fish shows its species, rarity
  (COMMON / RARE / EPIC / LEGENDARY), weight, length, combo multiplier
  and gold value. Streaks of catches multiply the price.
- **Shop [S]**: buy and equip rods (cast distance, reel speed), bait
  (bite speed, rare-fish odds), line (tension tolerance) and boats
  (cast reach, rare-fish odds) with the gold you earn.
- **Log [L]**: the catch log book tracks every species found, counts,
  best weights, recent catches and what the day was worth.
- **Day cycle**: each day lasts three minutes, dawn to dusk, with a gold
  goal, a target-fish bonus, changing weather (clear, breeze, rain
  shower) and golden-hour fishing at dawn and dusk.
- **Keys**: [H] help, [P] pause, [M] mute, [R] restart the day,
  [Esc] close panels. Touch works too: tap and hold.

All sound is synthesized with WebAudio - cast whoosh, splashes, the bite
alert, reel clicks, catch jingles and a gentle lake ambience with birds.
All art is drawn in code on the canvas; there are no image or audio files
and no network requests.

## How to run

Open `game/index.html` in a desktop browser. That is the whole game;
classic scripts only, so it works straight from `file://`.

To produce the hand-in output (`game/`, `screenshots/` and
`dossier.json`), run:

```
node main.ts
```

It writes to `/output`, or to `$MAKEFUN_OUTPUT_DIR` when that is set.
