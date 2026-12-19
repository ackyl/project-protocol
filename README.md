# Project Protocol

## Overview

One consciousness. Five machines. Three sectors between you and the exit.

A fast possession roguelite. You are a rogue signal escaping an industrial complex by transferring into the machines ahead: run, boost, fly and smash through a factory without stopping. An abandoned Racer keeps its boost. Jump into the Drone and watch the bike smash through a shutter below you.

## Run locally

Use Node 24 and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite and select **Play**. Use landscape orientation. Rotating to portrait suspends the run; rotate back to resume. Fullscreen requests a landscape lock where supported.

## How to play

The moving Racer is in range from the start. Hop into it, hit boost and transfer into the Drone before the shutter. Hold thrust to get over the live gate.

Leave a machine in the middle of its ability and it carries on as a weapon. Whatever it destroys pays you back with score, Overclock and speed. Hit 100% Overclock to bank a surge, then possess a press with cyan cable: Space drops it on whatever sits below and E hops on. Each sector exit offers a choice of mods, and each sector has an optional contract that earns a second mod.

**Daily route** gives everyone the same route for the calendar day. **Copy route link** on the results sheet shares any route, and opening such a link adds a **Shared route** button to the title screen. Replaying a route shows a violet ghost of your best run there, and the number beside the score compares you at the same point. Ghosts are kept for your last four routes and can be turned off in Settings.

Settings has music, effects, game speed and, on phones that support it, vibration. Game speed can drop to 85% or 70%; slowed runs count as escapes but set no records. **Archive** shows each ability, your statistics and fourteen feats to earn. Progress is local to the browser and origin.

## Controls

| Action | Keyboard | Touch | Gamepad |
| --- | --- | --- | --- |
| Use body | Space | Left thumb button | A |
| Possess cyan target | E | Possess | X, B or right bumper |
| Choose another body | Q or Tab, then E, or click | Tap a bracketed machine | Y or left bumper |
| Pause or resume | Esc | Pause, then Resume | Start |
| Pick a mod | 1, 2 or 3 | Tap a card | D-pad, then A |
| Replay route, new run | R, N | Buttons | D-pad, then A |
| Sound | M or speaker | Speaker | — |

To practise one encounter, run `npm run dev` and open the local URL with `?drill=` and its pattern name, for example `?drill=stamp`. The run starts just before that encounter with a surge banked and sets no records. Production builds ignore the parameter.

## Verification

```sh
npm run typecheck
npm run test
npm run build
npm run preview
```

## Deployment

The project produces a static site in `dist/` with `npm run build`. The Vercel preset is Vite with Node 24, `npm ci` and `npm run build`. Serve from the domain root. All art, fonts and audio ship with the build, and no environment variables or server are required. Deploy from commits pushed to `main` through the configured Git-based pipeline.

The build also writes `sw.js`, which keeps a full copy for offline play after the first visit over HTTPS or localhost. Adding the site to a phone's home screen opens it full screen in landscape where the browser allows. A new build replaces the old copy on the next visit.

## Documentation

- [Game design](docs/GAME_DESIGN.md)
- [Mechanics](docs/MECHANICS.md)
- [Visual direction](docs/VISUAL_DIRECTION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Development status](docs/DEVELOPMENT_STATUS.md)
- [Audio licenses](docs/AUDIO_LICENSES.md)
- [History](docs/HISTORY.md)
