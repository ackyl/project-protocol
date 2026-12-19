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

## Highway run prototype

Rules read from `src/chase/`. The road runs along x; y runs down the screen. The service road is 60–108, a walled verge 108–140 and four highway lanes of 26 pixels fill 140–244. Ramps open the verge for 120 pixels and close with a wall; each service road ends in a dead-end wall.

| Vehicle | Cruise | Top | Action, speed | Steer | Integrity |
| --- | ---: | ---: | --- | ---: | ---: |
| Car | 190 | 240 | Boost to 330 for 0.9 s, every 2.2 s | 120 | 3 |
| Truck | 150 | 195 | Ram at 260 for 1.1 s, every 2.6 s; breaks barricades and wrecks patrols | 80 | 6 |
| Bike | 210 | 270 | Nitro to 360 for 0.8 s, every 2.0 s | 165 | 1.5 |

- **Hops** reach 40 pixels behind, 130 ahead and 100 across, or 170 ahead and 140 across during the 1.4 s after a wreck. Patrols cannot be taken. A hop waits 0.3 s after the last, and a vehicle just left waits 0.6 s. The new vehicle keeps at least 90% of the old speed. A vehicle left mid-action keeps its speed for 1.6 s and wrecks any patrol it touches.
- **Patrols** arrive 300 pixels behind every 3.2 s, up to one, two after 3,300 and three after 7,600. They reach 285, ram for one integrity point at most every 1.6 s, then drop back. They always swerve around barricades and swerve around traffic with a skill of 0.7–0.98; a hard rear-end into traffic or a wreck takes them out.
- **Sight.** Patrols see anything in the open within 420 pixels; cover hides everything under it. A patrol that has not seen its target for 3 s loses it. A hop seen by a patrol or the drone retargets the patrols; an unseen hop leaves them on the empty vehicle until they catch it at a stop. Using the action or crashing in sight reveals the signal. A searching patrol recognises any vehicle faster than 225. From 2,400 the drone's 42-pixel light follows the vehicle the patrols believe is the signal, or sweeps the road; 0.45 s in the light identifies the signal.
- **Damage.** Barricades and walls cost 1 plus speed over 150 once per impact; rear-ending traffic costs relative speed over 300 above 70 px/s; a side-swipe at speed costs 0.25. At zero integrity the signal has 1.4 s to hop or is caught.
- **Score.** Half a point per pixel of new ground, 150 per close pass under 5 pixels above 170, 500 per takedown near the signal (750 by an empty vehicle), 400 per ghosted hop, 200 per barricade smashed, and 3,000 plus 40 per second under 100 s for escaping at 12,900.

## Source reference

The rules are in [src/game/](../src/game/). Machine and sector values are in [content.ts](../src/game/content.ts), encounter generation in [course.ts](../src/game/course.ts), contracts in [contracts.ts](../src/game/contracts.ts), and patrol roles in [security.ts](../src/game/security.ts).
