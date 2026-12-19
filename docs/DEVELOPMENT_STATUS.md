# Project Protocol — Development status

## Current build

**The action sprint (chunks 01–15) is complete,** last updated December 17, 2026. The build has five machines, five security units, 40 encounter patterns across three sectors with staged finales, fourteen mods in five families, nine contracts, armed bodies and paybacks, the machine archive, daily routes, shared links, best-run ghosts, fourteen feats, keyboard, touch and gamepad input, an offline copy and local records. One looping track plays under synthesized percussion and effects. On December 19, 2026 the documentation moved to the standard structure and the game took the name Project Protocol.

**Highway run slice** (December 19, 2026, branch `feature/highway-chase`, not pushed). A top-down highway chase reachable from the title menu or `#highway`, built to test the direction the owner described. The side-scrolling game is unchanged on this branch. See [Game design](GAME_DESIGN.md#direction-under-test-highway-run) and [Mechanics](MECHANICS.md#highway-run-prototype).

## Milestones

| Chunk | Delivered | Gate |
| --- | --- | --- |
| 01 | Landscape-first play; portrait suspends the run; safe thumb controls | 10 tests. Rotation, taps and Possess checked at 667×375, 844×390, 932×430 and 1280×720 |
| 02 | Faster cruise, new bursts, 332 px/s cap, 248 px reach. Mean speed 179 → 278 px/s, run 42.4 → 28.8 s | 10 tests. Keyboard and thumb hops checked at all three landscape sizes |
| 03 | Pursuit, Interceptor, Enforcer (hijackable), Hunter and Jammer | 14 tests. Touch play hijacked a pursuer |
| 04 | 16 encounters and three pursuit finales, 83 chunks per escape | 14 tests. All 64 reference seeds and a 64-run alternate strategy cleared |
| 05 | Runner slam, Magnet pulse, ramps, fuel tanks, armed chassis, escalating paybacks; pool of 37 | 23 tests. 256 seeds cleared by both lines |
| 06 | Fourteen mods in five families, nine contracts, a second pick for a fulfilled contract | 34 tests. Both lines cleared 256 of 256 |
| 07 | Sector props, finale scenes, title banner, foreground, sprite shards, positional audio with a limiter | 34 tests. Offline renders peaked at 0.79 with no clipping |
| 08 | Pilot model added; sixteen layouts changed; Overclock above 75 cut from 98% to 21–29% of a run | Scripted lines cleared 1,024 of 1,024 |
| 09a | One-key replays, gamepad, daily routes, shared links, chain and streak HUD | 41 tests |
| 09b | Repeating scenery painted once and copied; frame cost about 1 ms | 41 tests |
| 10a | Best-run ghosts, compared by route position | 46 tests |
| 10b | Offline worker, WebP art (4.6 MB → 0.7 MB), 85% and 70% game speeds | 47 tests. Offline reload and a 70% run passed on the production preview |
| 11 | Three Drone-into-wall patterns moved to sector two; longer early rescue reach; mods rebalanced | 53 tests |
| 12 | Fourteen feats in the record book and archive | 57 tests |
| 13 | Blackout, Relay and Decoy given room to react | 57 tests. Both lines cleared 512 of 512 |
| 14 | Sector tints and the ability bar drawn the same way in every browser | 57 tests |
| 15 | Drag, Bowling and Tanker added to the first sector; chained explosions staggered | 57 tests. Both lines cleared 512 of 512 |
| Docs | Standard README, AGENTS.md and eight docs under the Project Protocol name; the sprint tracker and Cinder Run records moved to [History](HISTORY.md). The visible title, page title, manifest and package name changed to Project Protocol | See Verification |

## Verification

**Pilot escapes over 400 seeds** after chunk 13. Chunk 15 kept perfect, good and casual within noise at 400, 350 and 110.

| Pilot | Timing error, misses | Escapes |
| --- | --- | ---: |
| Perfect | none | 400 |
| Expert | 0.10 s, 1% | 392 |
| Good | 0.16 s, 3% | 348 |
| Casual | 0.24 s, 8% | 113 |
| Novice | 0.34 s, 15% | 17 |

Survival mods lead the mod comparison because most runs end on a single unrescued wreck. Per-mod figures are in the sprint record in [History](HISTORY.md).

**Checks on Windows with Node 24**

| Check | Observed result |
| --- | --- |
| `npm run typecheck`, `npm run build` | Passed. About 293 kB of JavaScript, 96 kB compressed |
| `npm run test` | 57 tests passed, including 64 full routes with the conservative driver, 32 with the throwing driver, and 220 runs with pilots of different skill |
| Wider simulation study | 512 seeds with each scripted driver all escaped |
| `npm run preview` in desktop Chromium | Play, mod cards, bonus pick, pause, loss and escape at 1280×720, and the same panels with an emulated touch pointer at 932×430 and 667×375. Play also checked at 1024×768 |
| Shortcuts, daily route and gamepad | R, N and 1–3 by key events; a mocked standard gamepad covered focus, action, possession and pause |
| Ghosts | Two full runs of one route through the live loop; the tape survived a reload |
| Offline copy | With the preview server stopped, a reload restored the title, fonts, art, music and a shared route. Two rebuilds replaced older copies |
| Game speed | At 70%, simulation time advanced at 0.70 of real time. The escape counted and records did not change |
| Audio | Offline renders peaked at 0.79 of full scale with no clipped samples |
| Drawing cost | About 1 ms per 580×326 frame in three sampled scenes |

**Highway run measurements.** An autopilot that picks the clearest lane, takes service roads past full roadblocks, rams with trucks, boosts away from patrols and hops in cover was run over 100 seeds at three steering errors.

| Steering error | Escapes | Average escape | Hunted | Hops | Ghosted | Takedowns | Close passes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 px | 98 | 53.1 s | 47% | 27.1 | 2.5 | 11.0 | 4.7 |
| 6 px | 97 | 52.8 s | 48% | 25.9 | 2.7 | 10.8 | 4.6 |
| 12 px | 94 | 52.9 s | 48% | 27.6 | 2.3 | 10.9 | 6.6 |

**Highway run checks.** `npm run typecheck`, 68 tests including 11 for the chase, and `npm run build` passed; the bundle grew from 297.6 kB to 336.6 kB (112.2 kB compressed). On the production preview in the built-in Chromium pane: the title screen and menu link, the ramp and service road, a ghosted hop in the tunnel with the drone following the empty car, a full-roadblock crash and the results sheet at 1280×720, and the HUD with an emulated touch device at 667×375. No console errors. The game was stepped from the console for screenshots, so live input feel, the touch stick under a real thumb, the mocked gamepad and audio were not checked.

## Known limits

- **Not playtested by a person.** Pilot and mod results come from a model of a player, so perceived difficulty and balance need human review.
- **Highway run is a slice.** One authored stretch, no records, ghosts or daily routes for it, and code-drawn shapes only. Patrols wreck themselves about eleven times a run, which reads as chaos but cheapens takedowns. The autopilot escapes almost every run, so difficulty needs a human playtest.
- **No physical devices.** No phone, controller, vibration or home-screen install has been tested. No speaker listening test has been done.
- **Browsers.** Firefox and WebKit were last checked on the original release. The Safari-safe sector tints have only been seen in Chromium.
- **Frame pacing** during live play could not be measured in the embedded browser, which throttles hidden animation.
- **Simulation scope.** Simple contact bounds, vertical lifts and horizontal rails. Route replay restores the layout, offers and contracts; timing and input are the player's.
- **Records** stay in the current browser profile and origin.

## Earlier work

*The Cinder Run*, a one-delivery smuggling slice with cargo handling, ship emergencies and customs, was completed through `fe51f33`. Its briefs, plan and record are in [History](HISTORY.md), and its code is in git history before `5aeff28`.
