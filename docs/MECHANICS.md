# Project Protocol — Mechanics

## Overview

Current rules and numbers, read from `src/game/`. Design intent lives in [Game design](GAME_DESIGN.md).

The simulation uses 60 steps per second. Position is measured in logical pixels with height above the deck positive. Ten horizontal pixels count as one displayed metre. All three sectors together cover roughly 4,100 m.

## Controls and interaction

There are two actions: **use the current body** (Space, the left thumb button, or A) and **possess the cyan target** (E, Possess, or X, B or the right bumper). Q or Tab, the Y or left bumper, a click or a tap on a bracketed machine chooses another destination. Esc or Start pauses. 1–3 pick a mod, R replays the route and N starts a new one, with a short guard against keys mashed during a crash.

A keyboard possession press can wait up to 115 ms for a target to become eligible. Direct taps and clicks use a generous nearest-target hit area. A long press during play does not open a browser menu.

## Game systems

### Possession

A destination must be intact, clear of solid obstacles and within 44 pixels behind or 248 ahead. Height does not restrict transfers. A wreck adds 130 forward pixels in Assembly, 90 in Transport and 50 in Security during a 1.35 s rescue window. Movement freezes in that window. Missing the rescue ends the run.

White brackets indicate alternatives. The default favors unused, nearby bodies ahead of the player. The cyan name marks the selected body. Cycling keeps the selection while it remains eligible. Direct taps and clicks use a generous nearest-target hit area.

On transfer the new speed is at least the destination's existing speed and its sector-adjusted cruise speed. It carries a fraction of the excess over cruise, plus 30 and 0.24 times current Overclock. Speed is capped at 332 px/s. Cruise rises by 12 in Transport and 22 in Security, plus up to 46 from Overclock.

| Body | Cruise | Excess carried | Action |
| --- | ---: | ---: | --- |
| Runner | 175 | 82% | Vault from a surface, launching at 408 px/s against gravity of 1,100 px/s². Press again above 22 pixels to slam down at 640 px/s |
| Drone | 165 | 80% | Hold to climb, release to glide down. Full fuel lasts about 1.64 s and takes about 2.38 s to replenish |
| Racer | 211 | 94% | Boost toward 332 for 0.76 s, available again after 1.23 s |
| Demolisher | 145 | 74% | Charge toward 292 for 0.94 s, available again after 1.34 s |
| Magnet | 186 | 76% | Attach under a pink rail, where cruise rises by 40. Releasing adds 45 speed. Off the rail, pulse every 1.5 s |

A released machine coasts for up to 2.65 s. It becomes eligible again after 0.68 s if intact. A committed boost or charge can launch unused hosts forward. Reusing an old body adds a possession but earns no fresh-body chain bonus.

### Abandoned bodies and paybacks

Leaving a machine in the middle of its ability arms it. A boosting Racer or charging Demolisher stays live for the rest of its drive plus 0.6 s, a vaulting Runner for 1.2 s, a latched Magnet or a thrusting Drone for 1.4 s. An orange outline and a shrinking bar mark a live chassis. It destroys patrols on contact, including the one locked onto it, and takes out any single obstacle it hits. A boosted Racer or Demolisher still passes through what it could normally break. A machine left cold only coasts and wrecks.

Destruction by an abandoned body is a payback. It adds 16 Overclock plus 2 per streak step up to 5, gives the live body 22 speed and holds the chain open. Paybacks within 1.8 s of each other escalate. The base award is multiplied by one plus the streak, up to six.

A slam breaks red blocks, sets off fuel within 44 pixels, destroys grounded patrols within 62 and adds 40 speed on landing. A pulse destroys electrical gates from 40 pixels behind to 170 ahead and any Pursuit, Hunter or Jammer within 140.

### Shared interactions

- Red blocks require clearance or a heavy chassis. Amber shutters break at 250 impact speed. A Demolisher adds 35 impact speed and needs an active charge for reinforced blast doors.
- Electrical gates occupy the bottom 76 pixels. A Drone or latched Magnet can clear them. A press leaves a moving gap of 45–109 pixels below its teeth.
- Ramps launch grounded machines at 1.35 times their speed, up to 440 px/s. A boosted Racer clears a blast door or a gate. A cruising one falls short.
- Fuel tanks stand 34 pixels high. Anything that hits one sets it off, breaking blocks, shutters, blast doors and patrols nearby and chaining to tanks within 118 pixels. Only a boosting, charging or slamming body survives the contact.
- One-way lifts move between 27 and 73 pixels. Belts add 110 px/s² while grounded. Some unoccupied Racers move at 63 px/s on approach.

### Security

Each patrol locks onto one chassis. The red targeting corners close before impact. Transfer to shed pursuit or let a boosted body hit the attacker. White or cyan brackets allow hijacking a Pursuit as a Drone, an Interceptor as a Racer or an Enforcer as a Demolisher. These can be taken up to 108 pixels behind. The Hunter dives after the marked body and cannot be hijacked. Jump or fly over ground attacks. A speed above 292 can destroy the Enforcer. Security vehicles can open amber shutters.

A Jammer masks previously used machines behind you once its warning phase ends. Forward hosts and emergency transfers stay available. Patrol types expand by sector. Roles and lock durations live in src/game/security.ts.

## Progression and outcomes

### Scoring

Fresh hosts grant 12 Overclock, or 17 at an incoming speed of at least 290. Hopping into the same kind of machine you just left grants half. A close pass grants 11 and a break grants 16. Every gain is scaled by 1.15 minus current Overclock over 180, so the last stretch to 100 takes a burst of play. Decay is 6 per second plus 0.3 for each point held, with 8 more after 2.3 s without a new link. Slow travel below 170 adds another 6. A wreck clears both chain and Overclock.

A new host within 4.4 seconds continues the chain. Each transfer earns 100 base points plus 35 per link, counting up to 20 links. Near misses pay 130 and destruction pays 1.5 times impact speed, rounded. These events gain a multiplier of one plus the number of complete 25-point Overclock bands. Distance scores once per new pixel with a continuous multiplier up to three. Each sector exit pays 1,000 points.

### Mod pool

Each exit offers three cards from three different families. Owned mods leave the pool.

| Family | Mods |
| --- | --- |
| Flow | Relay adds 42 range. Inertia sets excess carry to 98% and arrival speed to at least 300, and distance covered at 300 or more pays three times. Cascade pays 1.5 times for every continued link |
| Demolition | Warhead makes every live impact explode with the radius of a fuel tank. Salvage resets cooldown and fuel on each payback and adds 25% to its value. Kickback raises the payback shove from 22 to 66 and the streak window from 1.8 to 3.6 s |
| Engine | Flywheel lengthens charge and boost by 70% and adds 50% to what they break. Slipstream carries an unfinished drive into the next body, breaks red blocks with it and pays 1.5 times for that link. Capacitor doubles the drive and fuse of an abandoned body |
| Overclock | Redline lets any body break blocks and shutters above 75. Above 90 it also opens blast doors, at a cost of 40 Overclock. Feedback halves decay and keeps half of Overclock through a wreck |
| Ghost | Phase lets a body pass one hazard hit within 0.4 s of a hop, then recharges for 12 s. Violet ticks around the core show it is ready. Spoofer allows Hunter and Jammer hijacks. Lifeline gives the first wreck of each sector 170 extra forward pixels, 120 behind and one more second |

### Contracts

A sector carries one optional contract. The route seed deals the first. After that, each card on the exit screen brings its own for the next sector, so the pick sets both build and goal. Counts restart in every sector. Fulfilling one pays 2,500 in Assembly, 5,000 in Transport and 10% of the current score in Security. In the first two sectors it also grants a second mod at the exit. The nine contracts and their goals live in src/game/contracts.ts. Flawless settles at the exit and is lost on any wreck, including a rescued one.

### Run end and records

A wreck opens a 1.35 s rescue window. Missing the rescue ends the run, and the results sheet shows the impact that ended it and a countermeasure. Clearing the third sector exit completes the escape. Results settle completed attempts, wins, best score, longest chain, best payback streak, fulfilled contracts, fastest escape and any new feats. Runs played below full game speed count as escapes but set no score, time or ghost records.

## Edge cases

- A possession press with no eligible destination does nothing. A destination must be intact and clear of solid obstacles.
- Reusing an old body counts as a possession but earns no fresh-body chain bonus.
- Restarting mid-run abandons that attempt.
- Menus, focus loss and portrait orientation suspend the simulation. Long frames are clamped to 100 ms.
- Blocked browser storage falls back to memory for the session.

## Signal run prototype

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
- **Ridden road machines** drive flat out in their lane. Rear-ending traffic or a side hit from cross traffic costs one integrity point; barricades and dead ends wreck them; cross traffic ridden off the map edge wrecks.
- **Patrols** arrive 250 below every 2.8 s up to the zone's count, reach 290, shift lanes at 95 px/s toward the signal, ram for one point at most once a second and swerve around stopped things when a lane is free.
- **Helicopter.** From the rail yard on, it hovers ahead; every 3.2 s it locks the ridden machine for 1.15 s (not a moving train), then a missile lands 0.35 s later with a 34-pixel blast. It respawns 9 s after being downed.
- **Feel (outside the rules).** Time always runs at full speed. The renderer draws at the screen's resolution with edges snapped to device pixels, and each frame is drawn at the time between fixed steps, so motion stays smooth at any refresh rate.
- **Score.** Half a point per pixel climbed, 60 times the combo per landing (landings within 2.6 s build it), 200 per smash, 300 per takedown near the signal (450 by a machine left behind), 800 for the helicopter, 250 for a clutch landing just before the old machine is destroyed, and 3,000 plus 30 per second under 150 s for escaping.

## Source reference

The rules are in [src/game/](../src/game/). Machine and sector values are in [content.ts](../src/game/content.ts), encounter generation in [course.ts](../src/game/course.ts), contracts in [contracts.ts](../src/game/contracts.ts), and patrol roles in [security.ts](../src/game/security.ts).
