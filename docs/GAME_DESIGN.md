# Project Protocol — Game design

## Concept

**Status:** three-sector possession roguelite, action sprint chunks 01–15 complete. It replaced *The Cinder Run*, a one-delivery smuggling slice that remains in git history (see [History](HISTORY.md)).
**Genre:** fast side-scrolling action roguelite in landscape, for desktop, touch and gamepad.

The player is a rogue signal moving through an industrial complex. The cyan core marks its current host. Forward motion is automatic. A hop changes the player's location, momentum and available action in one input. Five machines, three sectors, one exit.

## Direction under test: Highway run

The owner asked for a different feel: a top-down highway seen from above, free steering, ducking into cover and side roads, chased the whole way, and every run ending in an escape. A playable slice, **Highway run**, sits beside the main game (title menu or `#highway`) on the `feature/highway-chase` branch so the two can be compared before anything is rebuilt.

- **Keeps the hook.** The signal still hops between vehicles. Patrols chase the vehicle they believe it is in, so a hop nobody sees leaves them chasing an empty car, and a car left mid-boost still wrecks the patrol behind it.
- **Changes the controls.** Steering is free (keys, left stick or a thumb drag), plus two buttons: the vehicle's action (Car boost, Truck ram, Bike nitro) and hop.
- **One authored stretch** of about 1.3 km: a four-lane highway with two service roads reached by ramps, overpasses, tunnels and a warehouse for cover, roadblocks with a gap or a detour, a full roadblock only a truck or the service road gets past, a construction zone, a drone searchlight and an exit gate. Traffic is generated from the seed.
- **Stealth against speed.** Cover hides you and breaks a patrol's lock after 3 s. A searching patrol recognises anything faster than traffic, so blending in means slowing down.

Whether this replaces the side-scroller, merges with it or is dropped is the owner's call after playing it.

## Design pillars

1. **Decisions at speed.** You can vault the first obstacle or immediately hijack a moving Racer. Each machine is both a tool and a stepping stone to the next one. A crash changes the question from "Which route pays most?" to "What can I still reach?"
2. **What you leave behind matters.** Fire an ability and hop out, and the empty chassis carries on as a weapon. It can open the next door, set off fuel or meet the patrol that was chasing it. Cashing in several bodies in a row is the expert line.
3. **Two lines through every stretch.** The high route avoids the deck and exposes the player to overhead presses. The low route collects speed from belts and gives the Demolisher and Racer destructive opportunities. The signal can cross solid machinery if its destination is clear, often giving up a close pass or a smash.
4. **Two actions, instant replay.** Use the body, or possess the next one. A run restarts in one key.

## Core loop

**Hop → use the body → leave it armed or cold → hop again,** across three sectors. At each sector exit, pick a mod that also sets the next sector's contract. A run ends in an escape or a wreck, then the results sheet offers a replay of the same route or a new one.

## Playable scope

**Run structure**

| Sector | What the player learns | Generated encounters |
| --- | --- | --- |
| Assembly Line | Opening vault, boost, transfer, electrical gate, then single hazards and rail routes | 23 including Line collapse |
| Transport Network | Choose a low or high line around presses, vehicles, belts and live gates | 28 including Convoy raid |
| Security Perimeter | Link bodies across paired hazards with shorter approaches | 32 including Full lockdown |

After the opening, the first five encounters are drawn from seven patterns with one clear answer. Shuffled waves then avoid repeating a pattern within four draws. Three fixed finales concentrate each sector's signature mechanics: a collapsing production line ends in paired presses and blast doors, the convoy strings moving hosts together under Interceptor pressure, and Lockdown doubles up security locks on the final five obstacles.

Each sector starts with a Runner. The exit pauses the run for a choice of one of three mods, each tied to a contract for the next sector. A fulfilled contract adds a second pick, so a run finishes with two to four mods. The score, chain and Overclock carry between sectors. The last exit completes the escape. A failed run shows the impact that ended it and a countermeasure.

**Content**

- Five machines: Runner, Drone, Racer, Demolisher and Magnet, all available from the first run.
- Five security units: Pursuit, Interceptor, Enforcer, Hunter and Jammer. Three of them can be hijacked.
- 40 encounter patterns across three sectors, plus three staged finales.
- Fourteen mods in five families and nine sector contracts.
- Fourteen feats, local records and an archive of abilities and statistics.

**Replay**

A route seed fixes encounter order, placement offsets and the mod shuffle. Player timing changes the state of lifts, presses and abandoned bodies. Replaying a route lets a player trade safe transfers for a faster or higher-scoring line, with a ghost of their best run for company. Daily routes give everyone the same seed for a day, and route links share any seed. Fourteen feats give longer goals, from possessing every machine to escaping in under 75 seconds. Local records reward new hosts, chain length, final score and time to escape.

## Presentation

[Visual direction](VISUAL_DIRECTION.md) covers the art, interface, and audio.

## Out of scope

Backend services, accounts, online leaderboards, multiplayer, a story campaign, unlocks between runs (all machines start available), portrait play and heavy physics.

## Success criteria

1. A new player chains the opening Racer and Drone without instructions.
2. Players discover that abandoned bodies keep working as weapons and start throwing them on purpose.
3. Players replay the same route to beat their ghost.
4. Casual players reach the second sector most of the time, and the third sector feels earned.
