# sunrise-cove-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Bbbgtech/sunrise-cove-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Bbbgtech/sunrise-cove-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Sunrise Cove is a tiny fishing day in the browser: cast from a wooden dock into a turquoise lagoon, watch the bobber, strike the instant a fish bites, then play it in by reading the line tension so it never snaps. Every catch is sold at the dock; spend the coins on a better rod, stronger line and finer bait, and fill the album of twelve species, from the Silver Sardine to the dawn-only Moonfish. The day cycles through dawn, morning, midday and golden hour, and different fish wake at different hours, so when and where you cast matters. All art is drawn in code on a canvas and every sound is synthesised with WebAudio: no images, no audio files, no network, no build step.

Controls: hold SPACE or press and hold to charge the cast, release to throw, press fast on the bite, hold to reel and ease off when tension runs red. L opens the fishing log and album, B the tackle shop, M mutes. Touch works the same way. Progress is saved in your browser.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. The hand-in program is `main.ts`: it copies `game/` and `screenshots/` to the output folder and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
