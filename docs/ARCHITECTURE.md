# Project Protocol — Architecture

## Stack

- React, strict TypeScript, Vite, plain CSS, Vitest and an npm lockfile. The build is a static `dist/` with an offline worker, suitable for Vercel.
- No backend, router, accounts, external services, game engine or physics library.
- **Canvas 2D for the world:** React mounts a persistent canvas and publishes menus and HUD readouts. The mutable run advances outside React. The renderer and simulation share logical coordinates.

## Repository layout

| Module | Responsibility |
| --- | --- |
| `src/game/content.ts` | Host characteristics, sector parameters, mods, terrain, entity constructors |
| `src/game/course.ts` | Deterministic shuffle, encounter parts, sector pools and offers |
| `src/game/contracts.ts` | Contract terms, sector tallies and settlement |
| `src/game/random.ts` | Seeded shuffle |
| `src/game/simulation.ts` | Run state, time, commands, scoring, body lifetime and stage transitions |
| `src/game/security.ts` | Scheduled deployments, chassis locks, contact, hijacks and patrol destruction |
| `src/game/physics.ts` | Abilities, gravity, ground contact, rails, belts, ramps, impacts, explosions and clearance |
| `src/game/possession.ts` | Eligibility, selection priority, handoff and momentum |
| `src/app/controller.ts` | Input, pause, frame accumulator, event dispatch and screen navigation |
| `src/app/gamepad.ts` | Standard gamepad polling for play and menus |
| `src/app/routes.ts` | Route codes, shared links and the daily seed |
| `src/app/feats.ts` | One-run goals and the rule for each |
| `src/app/ghost.ts` | Recording, storing and reading back the best run of a route |
| `src/app/storage.ts` | Local record loading, validation and settlement |
| `src/render/sprites.ts` | Pixel primitives and shared machine sheet |
| `src/render/factory.ts` | Parallax layers, industrial equipment and hazards |
| `src/render/setpieces.ts` | Sector props, finale scenes, foreground and title banner |
| `src/render/security.ts` | Patrol drawing |
| `src/render/renderer.ts` | Camera, host markers, effects and pointer picking |
| `src/audio/sound.ts` | Audio activation, music, filters, effects and mixing |
| `src/components/App.tsx` | React menus, archive, prompts, HUD and touch controls |
| `src/fling/content.ts` | Signal run prototype: machines, zones, fling, patrol and helicopter tuning |
| `src/fling/sim.ts` | Signal run deterministic 60 Hz escape: world, spawning, machines, fling and landing, actions, collisions and scoring |
| `src/fling/render.ts` | Signal run top-down vertical drawing at device resolution, camera, aim arc and reticle, effects |
| `src/fling/streets.ts` | Signal run roads, intersections, rooftop and port atlases, bridge, water and exit |
| `src/fling/machines.ts` | Cached pixel vehicles, aircraft, headlights and exhaust |
| `src/fling/light.ts` | Small reusable Canvas 2D textures, glow, deterministic noise and rain |
| `src/fling/audio.ts` | Signal run music, siren and synthesized cues, using the main game's volume settings |
| `src/fling/Run.tsx` | Signal run screens, HUD, drag, keyboard and stick aiming and loop. `main.tsx` shows it by default and the side-scroller for `#classic` |
| `src/tests/flingBot.ts` | Autopilot for Signal run used by its tests and escape study |
| `src/tests/driver.ts` | Route driver shared by the simulation suite and browser checks. Its throwing option arms every body it leaves |
| `src/tests/pilot.ts` | A player model that reads hazards with a set reaction error and miss rate. Used to find unfair encounters and compare skill levels |
| `scripts/offline.mjs`, `scripts/worker.js` | Post-build step that lists the output and writes the offline worker |

## Simulation and state

- The controller accumulates up to 100 ms per frame and spends it in 1/60 s steps. Impacts leave simulation time running. Simulation time excludes menus and portrait suspension, and the controller pauses on focus loss.
- Game speed scales the time added to the accumulator, so the simulation steps are identical at every speed. A run that spends any frame below full speed is marked and skips scores, times and ghosts.
- The run publishes effects that the controller drains into sound and short-lived rendering events. Collision logic stays independent of playback.
- **Signal run timing.** The loop runs fixed 60 Hz steps at full speed and passes the leftover time to the renderer, which draws machines, the signal and the camera that far ahead along their velocities. Drawing never changes the simulation, so it stays deterministic.

The Signal run renderer samples `public/rooftops.webp` and `public/port.webp` around the simulated roads and cross streets. Lighting uses cached radial gradients and small reflection textures. Rain, glints and signs run on interpolated game time. Their placement uses a separate visual hash so drawing never consumes the route random sequence. The title uses `public/signal-run.webp`. All three ship with the offline copy. On high-density screens, 12 consecutive frame intervals over 25 ms switch the canvas to one pixel per CSS pixel until resize. World extents and pointer mapping come from the CSS size, so the swap leaves them unchanged. The DOM HUD always uses native resolution.

**Persistence**

- Browser storage uses `body-hop:v1`, kept from the working title so existing records survive. Starting saves the last seed. First possessions save discoveries immediately. A result settles completed attempts, wins, best score, longest chain, best payback streak, fulfilled contracts and fastest successful simulation time. Restarting mid-run abandons that attempt.
- Saved records carry a rules number. Raising it in `storage.ts` clears the best score and keeps everything else.
- Ghost tapes sample the run every four ticks and live under `body-hop:ghosts:v1` with their own rules number. Raise it when route generation or scoring changes. Recording only reads the simulation.
- Blocked storage falls back to memory for the session.

**Extension points**

- Add a machine to the typed definitions, its action and physical interactions, sprite row and cue. Add a host slot to at least one encounter and cover its input and failure cases.
- Define each pattern relative to its primary wall. The builder shuffles sector pools in waves, appends a fixed finale and shifts the hosts together by at most nine pixels. Add a conservative solution to `src/tests/driver.ts` and check its approach at the speed cap. Leave at least a quarter second at 310 px/s between a host and the first thing it must react to, and put a ground body near any press that follows a Drone. The pilot test covers the second rule.
- New mods need a description and a rule at the point where their effect applies. The offer builder filters owned mods. A future unlock system could filter these pools before shuffling.
- The music source feeds a low-pass filter and a separate music gain. Additional synchronized material can share its AudioContext start time. Effects have their own gain.

## Presentation and input

- The camera follows with exponential easing and extra forward visibility at speed. HUD updates are throttled between discrete actions.
- A keyboard possession press can wait up to 115 ms for a target. Pointer picking uses a generous nearest-target hit area. A standard gamepad drives play and menus, including the volume sliders.
- Portrait orientation suspends the simulation and audio without changing the underlying menu or manual pause.

## Verification

`npm run test` runs the simulation suite: full routes with the conservative and throwing drivers, pilot runs at several skill levels, contracts, paybacks, security, routes, ghosts and feats.

## Build and deployment

`npm run build` emits a static site to `dist/`, then `scripts/offline.mjs` writes `sw.js`. The worker caches every built file except the older font format under a name made from their contents. Pages load from the network first and fall back to the copy. Everything else loads from the copy. Old copies are deleted when a new worker activates. Serve locally with `npm run preview`.

Deploy from commits pushed to `main` through the configured Git-based pipeline.
