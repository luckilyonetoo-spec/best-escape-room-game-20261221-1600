# The Clockmaker's Study

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/luckilyonetoo-spec/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/luckilyonetoo-spec/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

A complete, original escape room game built for the
[make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).
Static files, no network, plays offline in desktop Chrome: open `game/index.html`.

## The game

Old Tomas wound every clock in the house at midnight — then one night he
simply wasn't there. You are locked in his study: one lamplit room in a single
frame, a door held by **three locks** — a chain with an iron padlock, an
electronic bolt on a four-digit keypad, and, behind the orchard painting, a
wall safe with four number dials.

Everything you need is in the room, and the clues hide in plain sight: a note
in Tomas's hand ("The hour the house fell silent keeps my savings. Mara's day
keeps the door."), a grandfather clock stopped at a very specific time, and a
calendar with one April date circled hard enough to tear the paper.

- Point-and-click: examine the window, bookshelf, desk, plant, clock, painting
  and the cat (she has seen this room locked before).
- A six-step puzzle chain: a key buried in the fig soil, a locked drawer, a
  dial safe, a dead fuse box, a keypad, and a winding crank that opens the
  clock's secret compartment.
- Satchel inventory with inspectable items, progressive hints, timer, click
  counter, and a win screen with your stats.
- Hand-drawn inline SVG room (moonlight, lamp glow, dust motes, a swinging
  pendulum), WebAudio-synthesized sound, no libraries, no assets, no network.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:
`python3 -m http.server` then visit `http://localhost:8000/game/`.

`main.ts` (Node 22) hands the entry in: it copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored make.fun
library in `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
