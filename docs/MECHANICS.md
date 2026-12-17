# Mechanics

## Possession

The simulation uses 60 steps per second. Position is measured in logical pixels with height above the deck positive. Ten horizontal pixels count as one displayed metre. All three sectors together cover roughly 4,100 m.

A destination must be intact, clear of solid obstacles and within 44 pixels behind or 248 ahead. Height does not restrict transfers. A wreck adds 22 forward pixels during a 1.35 s rescue window. Movement freezes in that window. Missing the rescue ends the run.

White brackets indicate alternatives. The default favors unused, nearby bodies ahead of the player. The cyan name marks the selected body. Cycling keeps the selection while it remains eligible. Direct taps and clicks use a generous nearest-target hit area.

On transfer the new speed is at least the destination's existing speed and its sector-adjusted cruise speed. It carries a fraction of the excess over cruise, plus 30 and 0.24 times current Overclock. Speed is capped at 332 px/s. Cruise rises by 12 in Transport and 22 in Security, plus up to 46 from Overclock.

| Body | Cruise | Excess carried | Action |
| --- | ---: | ---: | --- |
| Runner | 175 | 82% | Vault from a surface, launching at 408 px/s against gravity of 1,100 px/s² |
| Drone | 165 | 80% | Hold to climb, release to glide down. Full fuel lasts about 1.64 s and takes about 2.38 s to replenish |
| Racer | 211 | 94% | Boost toward 332 for 0.76 s, available again after 1.23 s |
| Demolisher | 145 | 74% | Charge toward 292 for 0.94 s, available again after 1.34 s |
| Magnet | 186 | 76% | Attach under a pink rail, then release on command or at its end |

A released machine coasts for up to 2.65 s. It becomes eligible again after 0.68 s if intact. A committed boost or charge can launch unused hosts forward. Reusing an old body adds a possession but earns no fresh-body chain bonus.

## Shared interactions

- Red blocks require clearance or a heavy chassis. Amber shutters break at 250 impact speed. A Demolisher adds 35 impact speed and needs an active charge for reinforced blast doors.
- Electrical gates occupy the bottom 76 pixels. A Drone or latched Magnet can clear them. A press leaves a moving gap of 45–109 pixels below its teeth.
- One-way lifts move between 27 and 73 pixels. Belts add 110 px/s² while grounded. Some unoccupied Racers move at 63 px/s on approach.

## Scoring

Fresh hosts grant 19 Overclock, or 27 at incoming speed of at least 248. A close pass grants 11 and a break grants 16. Energy tops out at 100. Base decay rises from 2 to 11 per second after 2.3 s without a new link. Slow travel below 170 adds 6 decay per second. A wreck clears both chain and Overclock.

A new host within 4.4 seconds continues the chain. Each transfer earns 100 base points plus 35 per link. Near misses pay 130 and destruction pays 1.5 times impact speed, rounded. These events gain a multiplier of one plus the number of complete 25-point Overclock bands. Distance scores once per new pixel with a continuous multiplier up to three. Each sector exit pays 1,000 points.

## Mod pool

Relay adds 42 range. Inertia sets excess carry to 98%. Lifeline extends rescue by one second. Flywheel lengthens charge and boost by 40%. Capacitor doubles thrust recovery. Feedback halves Overclock decay. Cascade doubles the 100-point base component on continued chains. Owned mods leave the offer pool.


## Security

Each patrol locks onto one chassis. The red targeting corners close before impact. Transfer to shed pursuit or let a boosted body hit the attacker. White or cyan brackets allow hijacking a Pursuit as a Drone, an Interceptor as a Racer or an Enforcer as a Demolisher. These can be taken up to 108 pixels behind. The Hunter dives after the marked body and cannot be hijacked. Jump or fly over ground attacks. A speed above 292 can destroy the Enforcer. Security vehicles can open amber shutters.

A Jammer masks previously used machines behind you once its warning phase ends. Forward hosts and emergency transfers stay available. Patrol types expand by sector. Roles and lock durations live in src/game/security.ts.
