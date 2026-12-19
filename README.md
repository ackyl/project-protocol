# Project Protocol

## Overview

**The Cinder Run** is a playable one-day smuggling contract. Walk through the two-deck freighter Mule–07, secure its cargo, repair the power bus and talk your way through Cinder Gate. The settlement records what the ship, the cargo and the bribe actually cost you.

## Run locally

Use Node 24.x to match the tested runtime (Node 24.14.1 and npm 11.11.0). The toolchain also supports Node 22.12+ on the 22.x line and Node 26+.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

## How to play

First-time players get a guided training run; it can be skipped and replayed from the job ticket.

The orange **cell** cooks while loose or carried; rack it before it vents. The teal **crate** broadcasts until it sits in the shield bay. The green **specimen** pays best but gets agitated outside a cradle and eventually pulses, spoiling itself and blowing nearby rack latches. Each route brings a **power surge** (lock the console's needle in the green, upper deck aft) and a **hull impact** (patch the breach with the rivet sequence); sometimes both at once. The clock never stops. At Cinder Gate you get 20 seconds to hide everything, then customs checks five places. The route code on the ticket identifies the run; *Replay this route* repeats it exactly.

## Controls

| Action | Keyboard | Mouse | Touch |
| --- | --- | --- | --- |
| Walk | Hold A/D or ←/→ | Click a spot on either deck | Hold ◀ ▶, or tap a spot |
| Ladder | W/↑ or S/↓ at the centre ladder (hold to climb on arrival) | Click the other deck or the ladder | ▲/▼ button, or tap the other deck |
| Grab, stow, repair | E or Space (nearest prompt) | Click the cargo, slot or console | USE button, or tap the target |
| Drop | Q | Click the courier | DROP button |
| Lock repair / leave | E or Space / Esc or walk away | Click the gauge | USE (LOCK) / LEAVE |
| Customs | E search · B bribe · 1/2/3 hand over | Buttons | Buttons |
| Rivets (breach patch) | Arrows or WASD | Click the arrows | Arrow buttons |
| Next run / replay route | R or Enter / T | Buttons | Buttons |
| Sound | M | Speaker button | Speaker button |

## Verification

```sh
npm run typecheck
npm run test
npm run build
npm run preview
```

## Deployment

The project produces a static site in `dist/` with `npm run build`. The Vercel preset is Vite. Deploy from commits pushed to `main` through the configured Git-based pipeline. The build bundles its fonts and assets and requires no environment variables or server.

## Documentation

- [Game design](docs/GAME_DESIGN.md)
- [Mechanics](docs/MECHANICS.md)
- [Visual direction](docs/VISUAL_DIRECTION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Development status](docs/DEVELOPMENT_STATUS.md)
- [Audio licenses](docs/AUDIO_LICENSES.md)
- [History](docs/HISTORY.md)
