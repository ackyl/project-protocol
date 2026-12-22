# Architecture

React, strict TypeScript, Vite, Vitest and Canvas 2D remain in use. The simulation is now a deterministic action reducer. A real-time update loop would advance the incident during reading. The old arcade simulations, procedural vehicles, scoring, input controller, old static assets and tests are preserved in Git history at f0685e9.

| Path under src | Responsibility |
| --- | --- |
| game/model.ts | Incident, clues, feeds, lines, hypothesis templates and orders |
| game/room.ts, promise.ts, campaign.ts | Authored cases and consequences |
| game/archive.ts | Searchable records, clearance, applicable case |
| game/engine.ts | Validation, matching, costs, transitions, outcomes |
| app/save.ts | Replay validation and compact action history in localStorage under body-hop:adam:1 |
| components/Run.tsx | Navigation, orientation, controller handling and app state |
| components/Operations.tsx, Visual.tsx | Surveillance, roster, icons, portraits and decorative Canvas rendering |
| components/Workspace.tsx, Modal.tsx | Evidence, Archive, Comms, Report and focused dialogs |
| audio/sound.ts | Web Audio score, noise bed, stings, suspension and independent gains |
| tests | Route drivers, content checks, state exploration and persistence |

## Add a case

Create an Incident and append it to cases in the engine. Define a host, feeds with percentage coordinates, evidence dictionary, hypotheses, unique field outcomes, crisis lines, endings, debrief and guide. Reserve key for the identified Anchor, safe for civilian protection and record for the historical clue. Add one corresponding archive record and update clearance for the chapter addendum. Supply a host portrait and score root. Add alternate route tests. Rule and command order affect the action journal, so migrate or version existing saves when changing those indices.

## Delivery

The worker is registered in production. The offline build script generates a content-versioned resource list. The worker uses the original body-hop- cache prefix, preloads local assets and falls back to cached HTML when navigation fails. Previous arcade storage remains untouched.
