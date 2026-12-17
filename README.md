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

Open the URL printed by Vite and select **Play**. The first stretch always begins with a red block. Vault just before it, hop into the orange Racer, hit boost and transfer into the Drone. Hold thrust to get over the live gate.

| Input | Desktop | Touch |
| --- | --- | --- |
| Use body | Space | Left thumb button |
| Possess cyan target | E | Possess |
| Choose another body | Q or Tab, then E, or click | Tap a bracketed machine |
| Pause or resume | Esc | Pause, then Resume |
| Sound | M or speaker | Speaker |

Adjust Music and Effects in Audio settings. Machine archive shows each ability, discovery history, best chain and escape statistics. Use Replay route after a run or replay the last seed from the archive. Progress is local to the browser and origin.

## Check the static build

```sh
npm run typecheck
npm run test
npm run build
npm run preview
```

Vite builds a static site in `dist/`. For Vercel, the Vite preset, Node 24, `npm ci`, and `npm run build` are sufficient. Serve from the domain root. All art, fonts and audio ship with the build.

## Project notes

- [Sprint tracker](docs/DEVELOPMENT_SPRINT.md)
- [Game design](docs/GAME_DESIGN.md)
- [Mechanics and balance](docs/MECHANICS.md)
- [Visual direction](docs/VISUAL_DIRECTION.md)
- [Architecture and extension points](docs/ARCHITECTURE.md)
- [Verification and limitations](docs/DEVELOPMENT_STATUS.md)
- [Music and sound licences](docs/AUDIO_LICENSES.md)
