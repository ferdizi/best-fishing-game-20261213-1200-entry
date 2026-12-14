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

## v2 improvements

- The hooked fish now thrashes half out of the surface with a foam and
  spray splash crown, instead of floating above the water.
- The fishing line is drawn thick with a dark outline and bright core,
  running from the rod tip to a visible steel hook in the fish's mouth,
  with the bobber riding the line.
- Every phase announces itself with a big banner: AIM / CAST with power
  percent and target depth zone, WAIT FOR THE BITE, BITE! HOOK IT!, and
  REEL! HOLD = pull, RELEASE = slack (plus LEGENDARY ON THE LINE).
- The tension meter has labeled zones: green SAFE and red DANGER, with a
  large needle and a hint line that never clips the frame edge.
- Catches are counted out loud: the catch card shows +1 CAUGHT with the
  running total, the fish plate shows what the fish is worth, and the
  catch log, shop prices and DAY WORTH figures are all larger.
- Brighter sky and water, solid-backed SHALLOW / MID-WATER / DEEP pills,
  and bigger bait, depth-chart and target-fish labels throughout, so the
  whole game reads at thumbnail size.

## How to run

Open `game/index.html` in a desktop browser. That is the whole game;
classic scripts only, so it works straight from `file://`.

To produce the hand-in output (`game/`, `screenshots/` and
`dossier.json`), run:

```
node main.ts
```

It writes to `/output`, or to `$MAKEFUN_OUTPUT_DIR` when that is set.
