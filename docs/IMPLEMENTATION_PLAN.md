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

### Signal run

The owner asked for a top-down escape that travels up the screen, with a rich landscape, snappy crashes and skill in moving between machines, keeping the possession idea. A first left-to-right highway slice with free steering was built (`be19486`) and replaced after feedback. Both live on `feature/highway-chase`, branched from the documentation baseline. The *Possess anything* chunk 16 work stays on `feature/possess-anything` until a direction is chosen.

| Step | Work | Status |
| --- | --- | --- |
| Highway run | Left-to-right chase with free steering and hops | Replaced |
| Signal run | Bottom-up escape: ride machines, fling between them, machine actions, three zones, helicopter; tests and autopilot | ✅ |
| Main game | Signal run opens by default, the side-scroller moves to `#classic`; slow motion and freeze-frames removed; drawing at device resolution with frame interpolation; pushed to production | ✅ |
| Night visuals | Original city and port scenery, pixel vehicles, wet streets, lighting and rain, title and HUD | ✅ |

## Acceptance checks

- Close each chunk with passing typecheck, test, and build commands and fix critical defects before advancing.
- Both scripted drivers clear every reference seed. New encounters have a conservative solution in the driver and pass the pilot fairness rules.
- The simulation is deterministic at 60 Hz and identical at every game speed.
- Desktop, short landscape and tall landscape touch layouts fit without overlap.
- Record pilot and mod measurements with each balance change.

## Next steps

Playtest with people on physical phones and controllers to check perceived difficulty, mod balance and readability at speed. Check Safari and Firefox, home-screen installation and audio through speakers.
