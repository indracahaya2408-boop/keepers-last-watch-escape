# keepers-last-watch-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/indracahaya2408-boop/keepers-last-watch-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/indracahaya2408-boop/keepers-last-watch-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Keeper's Last Watch** — a point-and-click escape room in a single frame.
A storm slams the lighthouse door and three locks hold it: a brass padlock, a
keypad bolt, and a heavy chain. Every code is hidden in plain sight in the
room: chalk numerals that only lamplight reveals (VII · III · IX) open the
desk drawer's 3-digit keypad; a crank and whale oil work the storm-shutter
winch so moonlight writes the wall safe's dial combination on the rug; and
the door keypad wants the year on the brass plaque above the door. Search the
raincoat, light the oil lamp, mind the inventory — and pet Biscuit the cat,
who is asleep through all of it. Synthesised rain, thunder, locks and meows;
no image or audio files, no network requests, just canvas and code.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or hand the entry in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Click objects to search and use them. Keys: `H` hint, `M` mute, `Esc` close a
panel, digits + `Enter` on keypads, arrow keys + `Enter` on the safe dial.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
