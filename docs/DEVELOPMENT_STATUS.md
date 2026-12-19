# Project Protocol — Development status

## Current build

**The action sprint (chunks 01–15) is complete,** last updated December 17, 2026. The build has five machines, five security units, 40 encounter patterns across three sectors with staged finales, fourteen mods in five families, nine contracts, armed bodies and paybacks, the machine archive, daily routes, shared links, best-run ghosts, fourteen feats, keyboard, touch and gamepad input, an offline copy and local records. One looping track plays under synthesized percussion and effects. On December 19, 2026 the documentation moved to the standard structure and the game took the name Project Protocol.

**Possess anything expansion, chunk 16** (December 19, 2026, branch `feature/possess-anything`, not pushed). Reaching 100 Overclock banks a surge, which lets the signal possess a wired press, hold it open for up to 2.0 s, drop it once on everything breakable beneath for escalating paybacks, and leave for the nearest machine with its speed intact. One new Transport encounter, Stamp, is built around it. This is the gate for the expansion: it waits for a human playtest before chunk 17 starts.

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
| 16 | Surge banked at 100 Overclock; wired press possession with drop, timed exit, fallback and stranding; Stamp encounter (41 patterns); press cues, brackets, HUD and How to Play line; dev-only `?drill=`; gated study harness | 70 tests. Both scripted lines cleared 512 of 512; press-line routes cleared 24 of 24 |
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

**Chunk 16 pilot escapes over 400 seeds,** before (the `docs/standardize-latest` build, measured again today) and after. `+press` pilots spend every surge on a wired press. Differences of a few runs are noise from the changed Transport draw.

| Pilot | Before | After | After, +press | Met Stamp with a surge | Wrecks at Stamp |
| --- | ---: | ---: | ---: | ---: | ---: |
| Perfect | 400 | 400 | — | 384 of 384 | 0 |
| Expert | 391 | 394 | 395 | 383 of 384 | 0 |
| Good | 350 | 359 | 352 | 359 of 373 | 0 |
| Casual | 110 | 104 | 112 | 212 of 311 | 0 |
| Novice | 12 | 17 | — | 44 of 180 | 6 |

Average scores moved by under 3%. Through Stamp alone, over 40 seeds, the press line took 0.73–0.84 s against 1.42–1.49 s for the Demolisher line, earned about 28% more score (24.6k against 19.0–19.7k from 60 Overclock) and 2.1 paybacks against 0.1, at entry speeds of 220, 280 and 332 px/s. Each Stamp host has at least 139 px (0.45 s at 310 px/s) before its first required reaction.

Survival mods lead the mod comparison because most runs end on a single unrescued wreck. Per-mod figures are in the sprint record in [History](HISTORY.md).

**Chunk 16 checks on macOS with Node 24.14**

| Check | Observed result |
| --- | --- |
| Baseline before changes | `npm ci`, typecheck, 57 tests and build passed; 297.6 kB of JavaScript, 97.9 kB compressed |
| `npm run typecheck`, `npm run build` | Passed. 302.5 kB of JavaScript, 99.6 kB compressed. The drill code is absent from the production bundle |
| `npm run test` | 70 tests passed and the 2 study tests skipped, including 11 press tests, Stamp from 180 and 332 px/s with both scripted lines, 24 press-line routes and the drill |
| Wider simulation study | 512 seeds with each scripted driver all escaped |
| `npm run preview` in the built-in Chromium pane | At 1280×720 with the keyboard: E possessed the press, Space dropped it for two escalating paybacks and the signal left for the Racer; the held patrol deployed after the exit. At 667×375 with an emulated touch device: the Possess button read *Press*, a tap on the press head entered it and the Possess button left early. At 932×430 with a mocked standard gamepad: Y cycled press, Racer and Demolisher, X possessed and A dropped. No console errors. The game clock was frozen and stepped from the console for screenshots, because the pane pauses the run when it loses focus |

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

## Known limits

- **Not playtested by a person.** Pilot and mod results come from a model of a player, so perceived difficulty and balance need human review. Stamp and the press are the gate for the expansion and wait for a playtest.
- **Surge supply.** A banked surge never expires, so good and expert pilots almost always arrive at Stamp with one, casual pilots two times in three and novices one in four. With one wired press per route the surge has no competing use yet. Chunk 17 has to decide whether it expires, costs more with use, or both.
- **Chunk 16 browser gaps.** 932×430 was checked with a mouse pointer and gamepad only, because the pane emulates touch only below 768 px wide. The `?drill=` link runs on the development server, which this session did not open; its logic is covered by a unit test and was repeated by hand on the preview. Live frame pacing with the press was not measured.
- **No physical devices.** No phone, controller, vibration or home-screen install has been tested. No speaker listening test has been done.
- **Browsers.** Firefox and WebKit were last checked on the original release. The Safari-safe sector tints have only been seen in Chromium.
- **Frame pacing** during live play could not be measured in the embedded browser, which throttles hidden animation.
- **Simulation scope.** Simple contact bounds, vertical lifts and horizontal rails. Route replay restores the layout, offers and contracts; timing and input are the player's.
- **Records** stay in the current browser profile and origin.

## Earlier work

*The Cinder Run*, a one-delivery smuggling slice with cargo handling, ship emergencies and customs, was completed through `fe51f33`. Its briefs, plan and record are in [History](HISTORY.md), and its code is in git history before `5aeff28`.
