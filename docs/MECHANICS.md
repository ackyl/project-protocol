# Project Protocol — Mechanics

## Overview

Signal Run is a seeded top-down escape. Ride moving machines, use their actions and transfer while under pursuit. Escape through the harbor gate or lose the signal.

## Controls and interaction

Mouse and touch can drag back and release to fling or tap/click a nearby machine to jump to it. Arrows or WASD aim, and E, Enter or F flings. On a standard gamepad, use either stick to aim and X, B or a bumper to fling. Space, the Action button or gamepad A activates the ridden machine. Esc, the Pause button or gamepad Start pauses. Portrait shows the rotate prompt and suspends the run. The [README](../README.md) has the quick reference.

## Game systems

Rules read from `src/fling/`. World x runs across 720 pixels and y runs up a 9,600-pixel route. Lanes are 18 pixels wide.

| Zone | Route | Roads and tracks | Threats |
| --- | --- | --- | --- |
| City streets | 0–3,200 | Avenues of 2, 4 and 2 lanes, cross streets about every 430 with traffic both ways, six roadblocks | Up to two patrols |
| Highway and rail yard | 3,200–6,600 | The 4-lane highway, a 2-lane road, two tracks ending in buffers, cross streets about every 760, seven roadblocks | Up to three patrols, the helicopter |
| Harbor | 6,600–9,600 | A 2-lane bridge over water, three roadblocks, the exit gate at 9,600 | One patrol, the helicopter |

Lanes that do not continue into the next zone end in a wall at the boundary.

| Machine | Ridden speed | Action |
| --- | ---: | --- |
| Car | 235 | Boost to 330 for 0.9 s, every 2.2 s; rams patrols and traffic aside. Integrity 2 |
| Truck | 175 | Jackknife once: a 38-pixel wall for 3 s that wrecks patrols, then burns out. Smashes traffic for one point of its 4 |
| Bike | 270 | Wheelie for 0.7 s, every 1.6 s, passing over everything. Integrity 1 |
| Train | 330 | Horn every 3 s clears 260 pixels of track ahead. Brakes into the buffers and waits there |
| Drone | 175 | Dive bomb once: a 54-pixel blast 40 ahead; the signal drops to the ground |

- **Fling.** Reach is 190 from a machine or the ground. Airtime is 0.14 s plus 1/1,100 s per pixel. A machine within 22 pixels of the aim, at either its current or predicted position, catches the signal, and the landing leads it by the airtime. A fling shorter than 8 pixels, a second fling in the air and a non-numeric target are refused.
- **Leaving.** A road machine left behind rolls on for 0.6 s, or 1.6 s if mid-action, then slows and stops; while rolling it wrecks patrols it hits (a payback). Trains and drones carry on as traffic.
- **Smash.** Landing on a patrol, a barricade or within 22 pixels of the helicopter wrecks it, then the signal carries on 64 pixels along its line.
- **Ground.** Landing on nothing, or losing the ridden machine, leaves 1.8 s to fling again; a patrol driving over the signal ends the run at once.
- **Ridden road machines** drive flat out in their lane. Rear-ending traffic or a side hit from cross traffic costs one integrity point; barricades and dead ends wreck them; cross traffic ridden off the map edge wrecks. From 1.1 s before that edge, the view flashes the edge red and shows EDGE above the machine (`fling.edgeWarning`); the warning changes no rules.
- **Patrols** arrive 250 below every 2.8 s up to the zone's count, reach 290, shift lanes at 95 px/s toward the signal, ram for one point at most once a second and swerve around stopped things when a lane is free.
- **Helicopter.** From the rail yard on, it hovers ahead; every 3.2 s it locks the ridden machine for 1.15 s (not a moving train), then a missile lands 0.35 s later with a 34-pixel blast. It respawns 9 s after being downed.
- **Feel (outside the rules).** Time always runs at full speed. The renderer interpolates between fixed steps, snaps vehicles to canvas pixels and adjusts drawing resolution on slow high-density displays.

## Progression and outcomes

- **Score.** Half a point per pixel climbed, 60 times the combo per landing (landings within 2.6 s build it), 200 per smash, 300 per takedown near the signal (450 by a machine left behind), 800 for the helicopter, 250 for a clutch landing just before the old machine is destroyed, and 3,000 plus 30 per second under 150 s for escaping.

- **Results.** The sheet shows time, distance, flings, landings, best combo, takedowns, smashes and clutch transfers. R replays the seed and N starts a new route. Results belong to the current run. The cause shown is the failure that ended the run: a fling or a landing clears the reason left by an earlier wreck.

## Source reference

[content.ts](../src/fling/content.ts) defines machine abilities, zone ranges, pursuit timing and points. [sim.ts](../src/fling/sim.ts) implements the run, collisions and scoring. [Run.tsx](../src/fling/Run.tsx) binds input to the simulation. The earlier side-scroller rules are linked from [History](HISTORY.md).
