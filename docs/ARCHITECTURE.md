# Architecture

React, strict TypeScript, Vite, Vitest and Canvas 2D. Static build, no backend. The rules are pure functions with no clock, and nothing in `src/game` touches the browser.

| Path under `src` | Responsibility |
| --- | --- |
| `game/config.ts` | Every tunable number |
| `game/sky.ts` | Titans, islands, weather, wind. `truth` and `forecast(today, known)` share the `Sky` interface |
| `game/route.ts` | Hops, what can be plotted, why a route is broken, what it asks for |
| `game/journey.ts` | `travel()`: walks a plan through a sky and returns steps, log, strain. Also discoveries |
| `game/kit.ts`, `people.ts` | Supplies and travelers |
| `game/visitors.ts` | The seven visits: wishes, conversations, letters, closing |
| `game/notes.ts` | Words for weather, distances, warnings |
| `game/visit.ts` | The reducer, replay of past plans, save validation |
| `components/Chart.tsx` | The map, the forecast strip, route editing, the review page |
| `components/Pack.tsx`, `Journal.tsx`, `Run.tsx` | Shelves, journal, stage flow |
| `components/Guide.tsx` | The introduction. Opens once for new players, and on the matching page from the map and the shelves |
| `components/Gate.tsx`, `app/screen.ts` | Full screen and rotation on touch devices. `fit()` says what the device still needs |
| `app/storage.ts` | Local storage under `skydrifters.` |
| `audio/sound.ts` | Web Audio synthesis |
| `tests/solver.ts` | Tries every route a player could draw. Used by the tests and `scripts/balance.mjs` |

## Data flow

`Game` holds the current stage, the route and bag being worked on, and `plans[]`. `past(plans)` replays every plan against `truth` to work out what is known, and `chartNow()` builds the forecast from that. Undoing a visit is therefore just dropping its plan.

Saves are version 3: `{ version, game }`. `restore()` checks every field and drops a save it cannot trust. Plans that load are always replayed under the current rules.

## Offline

`scripts/offline.mjs` lists the built files and writes `sw.js`. The cache keeps its original `body-hop-` prefix so that caches from earlier games on this address are cleaned up.
