# Architecture

React mounts a persistent Canvas 2D view and publishes menus and HUD readouts. The mutable run advances outside React. The renderer and simulation share logical coordinates. No external services are needed.

## Responsibilities

| Module under src/ | Responsibility |
| --- | --- |
| game/content.ts | Host characteristics, sector parameters, mods, terrain, entity constructors |
| game/course.ts | Deterministic shuffle, encounter parts, sector pools and offers |
| game/contracts.ts | Contract terms, sector tallies and settlement |
| game/random.ts | Seeded shuffle |
| game/simulation.ts | Run state, time, commands, scoring, body lifetime and stage transitions |
| game/security.ts | Scheduled deployments, chassis locks, contact, hijacks and patrol destruction |
| game/physics.ts | Abilities, gravity, ground contact, rails, belts, ramps, impacts, explosions and clearance |
| game/possession.ts | Eligibility, selection priority, handoff and momentum |
| app/controller.ts | Input, pause, frame accumulator, event dispatch and screen navigation |
| app/gamepad.ts | Standard gamepad polling for play and menus |
| app/routes.ts | Route codes, shared links and the daily seed |
| app/feats.ts | One-run goals and the rule for each |
| app/ghost.ts | Recording, storing and reading back the best run of a route |
| app/storage.ts | Local record loading, validation and settlement |
| render/sprites.ts | Pixel primitives and shared machine sheet |
| render/factory.ts | Parallax layers, industrial equipment and hazards |
| render/setpieces.ts | Sector props, finale scenes, foreground and title banner |
| render/renderer.ts | Camera, host markers, effects and pointer picking |
| audio/sound.ts | Audio activation, music, filters, effects and mixing |
| scripts/offline.mjs, scripts/worker.js (repository root) | Post-build step that lists the output and writes the offline worker |
| tests/driver.ts | Route driver shared by the simulation suite and browser checks. Its throwing option arms every body it leaves |
| tests/pilot.ts | A player model that reads hazards with a set reaction error and miss rate. Used to find unfair encounters and compare skill levels |
| components/App.tsx | React menus, archive, prompts, HUD and touch controls |

## Time and persistence

The controller accumulates up to 100 ms per frame and spends it in 1/60 s steps. Impacts leave simulation time running. A keyboard possession press can wait up to 115 ms for a target. Simulation time excludes menus and portrait suspension. The camera follows with exponential easing and extra forward visibility at speed. HUD updates are throttled between discrete actions.

Game speed scales the time added to the accumulator, so the simulation steps are identical at every speed. A run that spends any frame below full speed is marked and skips scores, times and ghosts.

The run publishes effects that the controller drains into sound and short-lived rendering events. Collision logic stays independent of playback. The controller pauses on focus loss. Browser storage uses `body-hop:v1`. Starting saves the last seed. First possessions save discoveries immediately. A result settles completed attempts, wins, best score, longest chain, best payback streak, fulfilled contracts and fastest successful simulation time. Restarting mid-run abandons that attempt. Saved records carry a rules number. Raising it in storage.ts clears the best score and keeps everything else. Ghost tapes sample the run every four ticks and live under `body-hop:ghosts:v1` with their own rules number. Raise it when route generation or scoring changes. Recording only reads the simulation. Blocked storage falls back to memory for the session.

## Offline copy

The worker caches every built file except the older font format under a name made from their contents. Pages load from the network first and fall back to the copy. Everything else in the list loads from the copy. Deleting old copies happens when a new worker activates.

## Extension points

- Add a machine to the typed definitions, its action and physical interactions, sprite row and cue. Add a host slot to at least one encounter and cover its input and failure cases.
- Define each pattern relative to its primary wall. The builder shuffles sector pools in waves, appends a fixed finale and shifts the hosts together by at most nine pixels. Add a conservative solution to src/tests/driver.ts and check its approach at the speed cap. Leave at least a quarter second at 310 px/s between a host and the first thing it must react to, and put a ground body near any press that follows a Drone. The pilot test covers the second rule.
- New mods need a description and a rule at the point where their effect applies. The offer builder filters owned mods. A future unlock system could filter these pools before shuffling.
- The music source feeds a low-pass filter and a separate music gain. Additional synchronized material can share its AudioContext start time. Effects have their own gain.
