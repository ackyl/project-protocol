# Project Adam

A single-player supernatural investigation game. It’s 2012. You’re Operator 16, the person who can see through the surveillance network when a disaster starts rewriting reality. What you discover determines what Squad 0 can do.

## Play locally

Use Node 24 and npm from this project folder.

```sh
npm ci
npm run dev
```

Open the URL Vite prints in a landscape window. The first incident opens immediately. Inspect the gold diamonds, switch cameras and compare observations. Open **Evidence**, select two cards and connect them. A hypothesis can reveal several field orders. Read the cost and confirm the agent’s assignment. Only orders advance Expansion.

Check **Comms** for the incident briefing and conversations. Search the **Archive** for precedents and file relevant passages as evidence. Open **Report** to review findings, resolve the incident or continue after a debrief. The question mark in Operations opens the field guide with an optional lead.

| Input | Controls |
| --- | --- |
| Mouse or touch | Select controls and cards. You can also drag one card onto another with a mouse. |
| Keyboard | 1–5 switch apps. Tab and Shift+Tab move focus. Enter or Space activates a control. Esc dismisses a dialog or returns to Operations. |
| Standard gamepad | D-pad moves focus. A activates, B backs out. Left and right adjust focused sliders. |

The console saves the investigation and three audio levels on this browser. The settings button offers a case restart or a fresh campaign. Portrait pauses play and audio. Rotate back to continue. Install from the browser for fullscreen landscape when supported. After the first online visit finishes caching on HTTPS or localhost, the game also works offline.

## Verification and release

```sh
npm run typecheck
npm run test
npm run build
npm run preview
```

The build is a self-contained Vite site served from the domain root. No backend or environment variables are required. Deploy only by pushing the completed commit to main for the existing Git-based deployment pipeline.

## Documentation

[Design](docs/GAME_DESIGN.md) · [Rules](docs/MECHANICS.md) · [Visuals](docs/VISUAL_DIRECTION.md) · [Art sources](docs/ART_SOURCES.md) · [Audio](docs/AUDIO_LICENSES.md) · [Architecture](docs/ARCHITECTURE.md) · [Plan](docs/IMPLEMENTATION_PLAN.md) · [Verification](docs/DEVELOPMENT_STATUS.md) · [Previous prototypes](docs/HISTORY.md)
