# Project Protocol — Development status

## Current build

**Signal Run** is a bottom-up escape in which the signal rides moving machines, flings between them and fires their actions. The public build opens to a generated hero image, Start and a short how-to. See [Game design](GAME_DESIGN.md) and [Mechanics](MECHANICS.md).

**Signal Run presentation.** Local art depicts the city, freight yard and harbor. Canvas 2D draws vehicles, aircraft, barricades, rain, reflections and impacts. The renderer uses device resolution, interpolates between fixed steps and keeps a fixed camera lead. The HUD and menus use the same night palette.

**Signal run is the only entry point.** The title no longer offers Classic side-scroller. Old `#classic` bookmarks open Signal run, and the side-scroller source remains in the repository.

## Milestones

The numbered milestones below record the earlier factory side-scroller. They describe its historical builds.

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

## Results cause, edge warning and test timing (December 19)

- **Results cause.** The crash reason was set when a ridden machine was wrecked and never cleared, so a run that recovered and later faded on the ground showed the old wreck as its cause. A fling or a landing now clears it. A new test fails without the fix.
- **Edge warning.** In a 100-seed autopilot sample, 15 of 46 losses were "Ran out of road at the edge of the map" in the city, the most common single cause. Riding cross traffic within 1.1 s of either edge now flashes that edge of the view and shows EDGE above the machine. It is drawing only, so seeded outcomes and the autopilot results are unchanged. Whether the warning is enough is a playtest question.
- **Test timing.** The side-scroller pilot test that compares skill levels runs 180 full routes and took about 5.8 s on a 4-core cloud machine, past Vitest's 5 s default. It now has a 30 s limit.
- Checks on Node 22.24: typecheck, all 70 tests and the production build passed. No browser was available here, so the edge flash was not checked on screen.

## Verification

**Main menu.** The opening screen uses generated [hero art](../public/menu-hero.jpg), the game title, Start, and three quick instructions. ImageGen brief: A cyan signal arcs between vehicles on neon streets below a rail yard and harbor. Verified the menu and launch in the Chromium production preview at 1280×720, 667×375, and 568×320, including the portrait prompt, return to landscape, and reload. Typecheck, all 68 tests, and the production build passed.

**Landscape play.** Chromium touch emulation checked the rotate prompt at 375×667 and resumed the same route at 667×375 and 568×320. The route clock stopped and restart and pause keys had no effect in portrait. Typecheck, all 68 tests, and the production build passed.

The production build has the browser title **Project Protocol - Signal Run** and the existing PNG favicon. Typecheck, all 68 tests, and the build passed.

**Earlier side-scroller pilot checks.** Pilot escapes over 400 seeds after chunk 13. Chunk 15 kept perfect, good and casual within noise at 400, 350 and 110.

| Pilot | Timing error, misses | Escapes |
| --- | --- | ---: |
| Perfect | none | 400 |
| Expert | 0.10 s, 1% | 392 |
| Good | 0.16 s, 3% | 348 |
| Casual | 0.24 s, 8% | 113 |
| Novice | 0.34 s, 15% | 17 |

Survival mods lead the mod comparison because most runs end on a single unrescued wreck. Per-mod figures are in the sprint record in [History](HISTORY.md).

**Earlier side-scroller checks on Windows with Node 24**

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

**Signal run measurements.** An autopilot that flings when its machine is in danger or a better one is in reach, leads its targets and uses obvious actions was run over 100 seeds at three aim errors. Its numbers predate the smoothness pass, which did not change the rules.

| Aim error | Escapes | Average escape | Lost in city / rail / harbor | Flings | Landed | Takedowns | Misses |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| 0 px | 54 | 39.9 s | 21 / 17 / 8 | 44.6 | 41.7 | 10.5 | 4.3 |
| 10 px | 54 | 39.9 s | 21 / 22 / 3 | 58.2 | 53.6 | 11.6 | 6.2 |
| 20 px | 52 | 39.6 s | 19 / 24 / 5 | 143.9 | 74.7 | 19.4 | 73.4 |

**Before the night visuals.** `npm run typecheck`, 68 tests including 11 for Signal run, and `npm run build` passed; the bundle is 342 kB (114 kB compressed). On the production preview in the built-in Chromium pane at 1280×720 and 2× pixels: the site opens on Signal run, the canvas renders at 2560×1440 in about 0.3 ms per frame, the live loop runs, and `#classic` opens the side-scroller with a link back. Earlier screenshots covered the city, aiming, a fling and landing, the rail yard, the harbor, the results sheet and the touch HUD at 667×375. No console errors. The pane throttles background animation, so real-time smoothness, a real thumb drag, the gamepad and audio still need a person.

**Night visuals checks.** Typecheck, all 68 tests and the production build passed. JavaScript is 350 kB (118 kB gzip). Three local WebPs add about 1.5 MiB. Chromium loaded them all after an offline reload. The worker lists 20 files.

- Checked the production preview in Chromium at 1280×720 with 2× density and in landscape touch emulation at 568×320, 667×375, 844×390 and 1024×768. Checked the title and results for overflow, action, aim, fling, pause, replay, reduced motion at the smallest size and the classic title. Used keyboard, synthetic touch and a simulated gamepad. No console errors.
- Ran the seeded pilot in the development browser and inspected the city, a moving train, the harbor and the exit gate on seed 2. The rail yard and ships have separate artwork from the city.
- In short 1280×720 headless Chromium samples, 1× ran at about 59 fps and 2× initially ran at about 22 fps. After adding adaptive resolution, the 2× sample averaged 51 fps over 2.6 seconds and 60 fps after the first 16 frames. These local frame intervals include the game loop and depend on the browser and hardware.

**Signal run entry check.** Typecheck, all 68 tests, and the production build passed. The Chromium production preview showed a single Run button and started gameplay at 1280×720 and at emulated landscape touch sizes of 568×320 and 844×390. A `#classic` bookmark opened Signal run, and setting that fragment during play preserved the current run.

## Known limits

- **Playtest coverage.** Scripted runs measure route outcomes. Human players still need to evaluate difficulty and feel.
- **Signal run is a slice.** One route of about 40 seconds for a good run (shorter than the two minutes aimed for), no records, ghosts or daily routes. Patrols wreck themselves about ten times a run. The truck's jackknife and the drone's dive are one-shot. Difficulty and feel need a human playtest.
- **No physical devices.** No phone, controller, vibration or home-screen install has been tested. No speaker listening test has been done.
- **Browsers.** Recorded Signal Run checks use Chromium. The earlier side-scroller had Firefox and WebKit checks.
- **Frame pacing** on physical devices and over long sessions still needs testing.
- **Route replay.** The same seed restores the route generation. Player timing and machine transfers shape the outcome.

## Earlier work

*The Cinder Run*, a one-delivery smuggling slice with cargo handling, ship emergencies and customs, was completed through `fe51f33`. Its briefs, plan and record are in [History](HISTORY.md), and its code is in git history before `5aeff28`.
