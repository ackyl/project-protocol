# Project Protocol — Implementation plan

## Objective

**Goal:** a fast, replayable three-sector escape in which possession and momentum carry every decision, playable with keyboard, touch and gamepad in a static browser build.

The rebuild in `5aeff28` replaced the Cinder Run slice. The action sprint below started from the baseline at `38a2ea1`, and every chunk in it is complete.

## Milestones

| Chunk | Work | Status |
| --- | --- | --- |
| 01 | Landscape-first mobile play with rotation pause and safe thumb controls | ✅ |
| 02 | Faster opening chain and momentum carried through transfers | ✅ |
| 03 | Five security threats with chassis locks, ramming and hijacks | ✅ |
| 04 | 16 new encounters and three pursuit finales in 4 km routes | ✅ |
| 05 | Armed bodies, paybacks, slam, pulse, ramps and fuel tanks | ✅ |
| 06 | Fourteen mods in five families and nine sector contracts | ✅ |
| 07 | Staged finales, sector props and layered percussion | ✅ |
| 08 | Unfair encounters removed with the pilot model; Overclock made an earned peak | ✅ |
| 09a–09b | One-key replays, gamepad, daily routes, shared links; cached scenery tiles | ✅ |
| 10a–10b | Best-run ghosts; offline copy, smaller art, slower game speeds | ✅ |
| 11 | Easier first sector and rebalanced mods | ✅ |
| 12 | Fourteen feats | ✅ |
| 13 | Room to react in three security encounters | ✅ |
| 14 | Browser-specific drawing paths removed | ✅ |
| 15 | Three new first-sector encounters | ✅ |

### Possess anything expansion

Goal: lift the design review from 6.9 toward 8.0, chiefly progression (5), discovery (6) and feasibility (6), through progression that changes what the player can do. Work happens on `feature/possess-anything`; each chunk ends with code, tests, a browser check, docs and a commit, and nothing is pushed without the owner's go-ahead.

| Chunk | Work | Status |
| --- | --- | --- |
| 16 | Gate: possess one press with a surge; Stamp encounter in Transport | ✅ Built, waiting for playtest |
| 17 | Possession ladder: crane, lift and Security turret behind Overclock; pilot study before and after | — |
| 18 | Starting roster of Runner and Racer; unlocks by sector and feat; fair daily and shared routes; record migration | — |
| 19 | Four signals (Relay, Parasite, Swarm, Glitch), each changing one possession rule | — |
| 20 | Salvage grafting at sector exits, 4–6 grafts | — |
| 21 | Directive memories: about 20 archive fragments | — |
| 22 | Titan finale: a walking assembler in Security | — |
| 23 | Style scoring and mod rebalance | — |
| 24 | Integration pass, How to Play, offline and drawing-cost checks | — |

## Acceptance checks

- Close each chunk with passing typecheck, test, and build commands and fix critical defects before advancing.
- Both scripted drivers clear every reference seed. New encounters have a conservative solution in the driver and pass the pilot fairness rules.
- The simulation is deterministic at 60 Hz and identical at every game speed.
- Desktop, short landscape and tall landscape touch layouts fit without overlap.
- Record pilot and mod measurements with each balance change.
- Encounters that wire a factory piece stay solvable without it and are also cleared by the press-line driver.

## Next steps

Playtest with people on physical phones and controllers to check perceived difficulty, mod balance and readability at speed. Check Safari and Firefox, home-screen installation and audio through speakers.
