# Project Protocol — Signal Run

## Concept

A top-down cyberpunk action game about a rogue signal trying to escape a neon city. Moving machines carry the signal through rain-slick streets, a rail yard and a harbor. It can take over a machine and use its ability while that machine follows its own course. Play is landscape-only with keyboard, mouse, touch or gamepad.

## Design pillars

1. **Two actions.** Fling to another machine or fire the current machine's ability. The route ahead determines whether speed, clearing an obstacle or ditching the current host matters most.
2. **The machine you leave behind still matters.** Fire an action, then fling away. Abandoned road vehicles can keep rolling into patrols and earn takedowns.
3. **Recover in motion.** A direct hit can smash a patrol, barricade or helicopter and carry the signal onward. A missed transfer leaves a short window to escape from the ground.

## Core loop

Ride a moving machine, read the traffic ahead, use its ability, then fling to a new host. Landings build a combo. Clear the harbor gate to escape, or try the same seed or a fresh route from the results screen.

## Playable scope

| Zone | What changes |
| --- | --- |
| City streets | Traffic crosses neon avenues and roadblocks close off lanes. Patrols ram the occupied machine. |
| Highway and rail yard | Trains offer a fast ride on fixed tracks. Jump before the buffers and abandon a machine before the helicopter's missile hits. |
| Harbor | A narrow bridge, patrols, drones and helicopter pressure lead to the exit gate. |

Five machines are available in the route. Cars boost, trucks jackknife, bikes wheelie, trains clear the track with a horn, and drones dive-bomb. The route seed fixes the initial roadblocks and random sequence. Player inputs decide transfers, hits and near misses. See [Mechanics](MECHANICS.md).

## Presentation

Generated menu art shows a cyan transfer on a wet neon road. The in-game top-down view uses separate city and harbor art, pixel vehicles and rain effects. The camera keeps a forward view while the simulation runs at full speed. See [Visual direction](VISUAL_DIRECTION.md).

## Out of scope

Campaign progression, multiplayer, online leaderboards, unlocks, saved route records and portrait gameplay. The earlier factory side-scroller and smuggling prototype are documented in [History](HISTORY.md).

## Success criteria

1. New players can identify their host and complete an intentional transfer on their first run.
2. Players use machine abilities to avoid an obstacle and learn that an abandoned vehicle can wreck a pursuer.
3. Players can read patrol and helicopter warnings while travelling at speed and understand a failed run well enough to try again.
