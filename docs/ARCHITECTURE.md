# Project Protocol — Architecture

## Stack

React, strict TypeScript, Vite, plain CSS and Vitest. React mounts the menu, HUD and persistent Canvas 2D surface. The mutable simulation runs outside React. The static build bundles its fonts, art, audio and service worker.

## Repository layout

| Module | Responsibility |
| --- | --- |
| `src/fling/content.ts` | Signal Run: machines, zones, fling, patrol and helicopter tuning |
| `src/fling/sim.ts` | Signal run deterministic 60 Hz escape: world, spawning, machines, fling and landing, actions, collisions and scoring |
| `src/fling/render.ts` | Signal run top-down vertical drawing at device resolution, camera, aim arc and reticle, effects |
| `src/fling/streets.ts` | Signal run roads, intersections, rooftop and port atlases, bridge, water and exit |
| `src/fling/machines.ts` | Cached pixel vehicles, aircraft, headlights and exhaust |
| `src/fling/light.ts` | Small reusable Canvas 2D textures, glow, deterministic noise and rain |
| `src/fling/audio.ts` | Signal run music, siren and synthesized cues, reading the stored mix defaults |
| `src/fling/Run.tsx` | Signal run screens, HUD, drag, keyboard and stick aiming and loop. `main.tsx` mounts Signal run for every URL fragment. |
| `src/tests/flingBot.ts` | Autopilot for Signal run used by its tests and escape study |
| `scripts/offline.mjs`, `scripts/worker.js` | Post-build step that lists the output and writes the offline worker |

[main.tsx](../src/main.tsx) mounts Signal Run for every URL fragment. The legacy side-scroller remains in [src/game/](../src/game/), [src/app/](../src/app/) and its associated presentation modules. [History](HISTORY.md) links to its architecture and rules.

## Simulation and state

The animation loop accumulates up to 100 ms per frame and advances fixed 60 Hz steps. The renderer draws ahead by the leftover fraction of a step, using current velocities for the player, machines and camera. Draws never modify simulation state. Pause, focus loss and portrait stop gameplay progression. The current route can be replayed with its seed from the pause or results screen.

A seed controls the route's obstacle placements and traffic randomness. The simulation emits events for rendering and audio. Procedural visual noise has its own hash. Signal Run does not persist best runs or daily routes. Its audio reads existing settings through [storage.ts](../src/app/storage.ts).

## Presentation and input

The renderer samples the rooftop and port atlases around the simulated roads, tracks and harbor. It caches radial lighting and reflection textures. Rain, lights and signs run on interpolated game time. After 12 consecutive frame intervals over 25 ms, it switches the canvas to one device pixel per CSS pixel until resize. HUD text and controls stay at native resolution.

The menu uses [generated hero art](../public/menu-hero.jpg) and a single Start action. [Run.tsx](../src/fling/Run.tsx) normalizes mouse, touch, keyboard and gamepad input. On supported phones, it requests full screen and a landscape lock. Portrait blocks input and suspends the run and its audio.

## Verification

`npm run test` includes Signal Run's transfer, ability, threat and escape tests and the [scripted route driver](../src/tests/flingBot.ts). The suite also retains the earlier side-scroller's coverage.

## Build and deployment

`npm run build` emits a static site to `dist/`, then [offline.mjs](../scripts/offline.mjs) writes the content-versioned service worker. Pages load from the network first and fall back to the local copy. Old copies are deleted when a new worker activates. Serve locally with `npm run preview`. Deploy through the configured Git pipeline from commits pushed to `main`.
