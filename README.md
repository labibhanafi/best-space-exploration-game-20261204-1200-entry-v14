# CHOIRLIGHT — The Triangulation of the Vesper Chorus

A space exploration game for make.fun's *best-space-exploration-game*
bounty, built with the competition kit. You command the listening ship
*Aulos* (Capt. Ines Vey, the Canticle Survey) in the Drowned Reach,
where an unseen Chorus sings from somewhere east of Kyrie Trench — and
the only chart that can find it is one drawn by ear.

## The game

The Chorus's heart drifts daily. Sail to any of the eighteen listening
grounds and **LISTEN** (E) to take a bearing: a ray toward the heart,
wrong by an error that listener **POSTS** (J) shrink. Three fresh
bearings triangulate an estimate with an uncertainty ring; when the
uncertainty falls far enough the Throat is charted, and **RESONATE**
(G) there at clarity 70% or better wins the season. Bearings stale in
six days, because the singer moves. Against you stands the Hush, a
silence front sweeping in from the west that leaves every ground it
covers deaf — and it is coming for Litany Garden. Work grounds for
trade goods (K), sell them at the two harbour registers (F), and take
priced contracts off the rail. The season is 36 days; then the Long
Silence falls.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only):
  stages `game/` and `screenshots/` into the output directory and
  writes `dossier.json` with the kit's `buildDossier`.
- `serve.ts` — a tiny static server for local play.
- `game/` — the game itself: `index.html` plus ES modules under
  `game/src/` (`config` the Reach and its rules, `world` the state and
  triangulation, `render` the listening chart, `input`, `shots` the
  staged screenshot states, `main` the loop).
- `screenshots/` — four captures of the game itself; the first is the
  cover.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.

## Play it locally

```
node serve.ts          # then open http://localhost:8140/
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in
```
