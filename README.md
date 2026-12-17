# BODY//HOP

One consciousness. Five machines. Three sectors between you and the exit.

Run, boost, fly and tear through a factory by transferring into the machines ahead. An abandoned Racer keeps its boost. Jump into the Drone and watch the bike smash through a shutter below you.

## Play locally

Use Node 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Use landscape orientation. Rotate back to landscape to resume a suspended run. Fullscreen requests a landscape lock where supported.

Open the URL printed by Vite and select **Play**. The moving Racer is in range from the start. Hop into it, hit boost and transfer into the Drone before the shutter. Hold thrust to get over the live gate.

| Input | Desktop | Touch | Gamepad |
| --- | --- | --- | --- |
| Use body | Space | Left thumb button | A |
| Possess cyan target | E | Possess | X, B or right bumper |
| Choose another body | Q or Tab, then E, or click | Tap a bracketed machine | Y or left bumper |
| Pause or resume | Esc | Pause, then Resume | Start |
| Pick a mod | 1, 2 or 3 | Tap a card | D-pad, then A |
| Replay route, new run | R, N | Buttons | D-pad, then A |
| Sound | M or speaker | Speaker | — |

Leave a machine in the middle of its ability and it carries on as a weapon. Whatever it destroys pays you back with score, Overclock and speed. Each sector also has an optional contract that earns a second mod.

Daily route gives everyone the same route for the calendar day. Copy route link on the results sheet shares any route, and opening such a link adds a Shared route button to the title screen. Replaying a route shows a violet ghost of your best run there, and the number beside the score compares you at the same point. Ghosts are kept for your last four routes and can be turned off in Settings. Settings has music, effects, game speed and, on phones that support it, vibration. Game speed can drop to 85% or 70%. Slowed runs count as escapes but set no records. Archive shows each ability, your statistics and fourteen feats to earn. Progress is local to the browser and origin.

## Check the static build

```sh
npm run typecheck
npm run test
npm run build
npm run preview
```

Vite builds a static site in `dist/`. For Vercel, the Vite preset, Node 24, `npm ci`, and `npm run build` are sufficient. Serve from the domain root. All art, fonts and audio ship with the build.

The build also writes `sw.js`, which keeps a full copy for offline play after the first visit over HTTPS or localhost. Adding the site to a phone's home screen opens it full screen in landscape where the browser allows. A new build replaces the old copy on the next visit.

## Project notes

- [Sprint tracker](docs/DEVELOPMENT_SPRINT.md)
- [Game design](docs/GAME_DESIGN.md)
- [Mechanics and balance](docs/MECHANICS.md)
- [Visual direction](docs/VISUAL_DIRECTION.md)
- [Architecture and extension points](docs/ARCHITECTURE.md)
- [Verification and limitations](docs/DEVELOPMENT_STATUS.md)
- [Music and sound licences](docs/AUDIO_LICENSES.md)
