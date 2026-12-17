# BODY//HOP development status

Follow [the active sprint](DEVELOPMENT_SPRINT.md) for the current build. The original release measurements below are historical.

## Original playable build

The local build runs from title to escape or signal loss. It includes five machines, a fixed opening, 13 reusable encounter patterns across three sectors, seven run modifiers, the machine archive and local records. The music uses one looping track with live filtering and an extra percussion layer. Effects are synthesized in the browser.

## Verification on Windows with Node 24.13.0

| Check | Observed result |
| --- | --- |
| npm ci, npm run typecheck, npm run build | Installed successfully, typecheck passed and static production bundle built |
| npm run test | 10 tests passed, including 64 seeded runs through all 13 encounter types. The route driver used movement and possession commands and cleared all 64 without an emergency transfer |
| npm run dev | Loaded the game, started a run, paused and opened audio settings |
| npm run preview | Served the production build on loopback. Verified desktop and emulated touch play in headless Chrome |
| Production desktop 1000 × 600 and touch 390 × 844 | Both escaped on seed 0119D7 with Feedback and Capacitor, 131,468 points, 27 consecutive possessions, all five machines, 100% peak Overclock, 1,170 m and 42.6 simulation seconds |
| Additional touch checks at 390 × 844, 375 × 667 and 844 × 390 | Vault, tap an eligible host, boost, use Possess, hold and release thrust, pause, resume, restart, emergency transfer, loss and replay |
| Persistence | Reload preserved score, longest chain, escape time, discoveries, completion counts and seed. Music and effects levels also survived reload |
| Audio | Chrome decoded a 96-second looping buffer. Analyser readings showed a live signal, zero output after mute and a signal after unmute. Pause suspended the context. Checked a decoded audio excerpt spanning the loop seam |
| Short performance sample | Four real-time opening sequences in headless Chrome averaged about 137–144 animation frames per second, with 35 DOM elements at each sample endpoint |

The full browser plays used Playwright, a fixed route seed and an accelerated animation clock. Desktop used keyboard actions and target cycling. Touch used emulated taps and held input. Separate real-time checks covered mouse targeting and the opening Runner → Racer → Drone → Runner chain. The automated simulation suite lives in the repository. Browser checks were run from a temporary harness.

## Additional verification

- Firefox 162 at 1280 × 800 with keyboard input and Playwright WebKit 27.2 at 390 × 844 and 375 × 667 with emulated touch input passed the production preview checks. Both engines completed the opening Runner → Racer → Drone chain, pause, restart, emergency possession, loss, replay and a reload with saved score and discoveries. These checks used an accelerated browser clock and muted audio.
- A separate simulation pass used the same route driver on 1,024 more seeds with varying mod choices. All reached the exit without a wreck. This sample supplements the 64 runs in the automated suite.
- Headless Chrome at 390 × 844 with 4× CPU throttling completed ten consecutive real-time attempts, alternating an emergency hop and an unassisted loss. All ten results persisted with zero page errors. Per-attempt animation callback rates averaged 110–142 Hz. These are host measurements, separate from the fixed 60 Hz simulation and physical phone performance.

## Refinements from testing

The initial camera snap obscured outgoing impacts. The camera now catches up smoothly. The relay pattern originally left too little diving room between the electrical gate and the overhead press. A Runner on the far side provides a low exit. The phone results screen wraps the personal best comparison as a unit.

## Limits

Physical phones, Safari, sustained low-end hardware performance and an uninterrupted human speedrun remain unverified. The system output stayed muted. Audio checks covered the waveform and browser mix, with no speaker listening test. Seed coverage is sampled. The simulation uses simple contact bounds, vertical lifts and horizontal rails. Route replay restores the layout and offers, with timing and input left to the player. Records stay in the current browser profile and origin.
