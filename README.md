# rempah-spice-ledger

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/AndhyzVancukers/rempah-spice-ledger/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/AndhyzVancukers/rempah-spice-ledger/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**REMPAH — The Last Spice Ledger.** The Monsoon Auditor is sailing in to
collect every debt on the spice route, and you are the ledger keeper who
has to settle the final page first. Cross eight harbours on a branching
map — salt markets, toll bridges, night bazaars, lantern-lit rests — and
fight the harbour spirits with a deck you build as you go: bird chili
that leaves enemies Scorched, a wave kris that strikes three times, hard
bargains paid in your own blood, and a storm lantern that guards you
every dawn of the fight.

Every spirit telegraphs its intent overhead — attack, guard, curse,
summon — so each turn is a readable puzzle: spend your Bara (coals) on
damage, block, draw and powers, then end the turn and take what you
chose not to prevent. Win cards, coins and relics (a brass scale, dried
chili, the monsoon bell) from fights and elites, upgrade at rests, shop
at bazaars, gamble at strange tides, and face the Auditor himself in the
Monsoon Court.

## Play it

Open `game/index.html` in a desktop browser, or serve `game/` with any
static server. No network, no build step, no dependencies.

- **Click a card** (or press **1–8**) — play it; click a spirit to aim
- **E** — end turn · **T** — drink a ginger tonic · **M** — mute
- **Click a glowing harbour** — sail the route on the map

## How it is built

One file, one job:

- `game/src/cards.js` — 30 cards, 7 spirits, 6 relics: every name,
  number and flavour line in one table
- `game/src/main.js` — run state, the branching harbour map, combat
  (energy, hand, draw/discard/exhaust, intents, statuses, powers),
  rewards, rests, shops and events
- `game/src/render.js` — all drawing: dusk harbour, batik borders,
  lanterns, the keeper, seven hand-drawn spirit shapes, intent bubbles
  and the fanned hand of cards
- `game/src/audio.js` — gamelan-ish plucks, paper, gongs: all WebAudio,
  no audio files

`screenshots/` holds four real renders of the game: a fight against an
elite pair, the title, the spice-route map, and the Monsoon Auditor.

## Hand-in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
