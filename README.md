# Project Protocol

## Overview

You are a rogue signal escaping a city. You never drive: you ride whatever moving machine you are in, fling yourself to the next one, and fire each machine's own action, all the way up through city streets, a highway and rail yard, and a harbor bridge to the exit.

## Run locally

Use Node 24 and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite and select **Run**. The game plays in landscape only. Rotating to portrait pauses it, and phones go full screen with a landscape lock where the browser allows.

## How to play

Drag back anywhere on the screen and release to fling, like a slingshot. A dotted arc shows where you will land and snaps onto the machine you point at; a tap on a machine also jumps straight in. Each machine has one action: the car boosts, the truck jackknifes into a wall that patrols crash into, the bike wheelies over roadblocks and traffic, the train horn clears the track ahead, and the drone dive-bombs what is below.

Fling onto a patrol car, a roadblock or the helicopter to wreck it and keep flying. Land on nothing and you have a moment to fling again before the signal fades or a patrol runs it over. When the helicopter's red lock closes on your machine, jump. A machine you leave mid-action keeps going and wrecks the patrols behind it.

The original side-scroller is still playable as **Classic side-scroller** on the title screen, or at `#classic`, with its daily routes, ghosts, mods, contracts, feats and archive. Its records are kept in the browser as before.

## Controls

| Action | Keyboard and mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Fling | Drag back and release, or hold arrows or WASD to aim and press E | Drag back and release, or tap a machine | Left or right stick to aim, then X, B or a bumper |
| Machine action | Space | Action button | A |
| Pause or resume | Esc | Pause | Start |
| Run again, new route | R, N | Buttons | A |
| Sound | M | — | — |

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
