# Project Protocol — Visual direction

## Intent

A colourful industrial escape at speed. Cyan identifies the signal, the targeted host and the handoff, so the player can always read which machine they are in while the camera catches up.

## Art direction

**Pixel grid**

The world uses a 326-pixel reference height in landscape, with a minimum width of 352 logical pixels. Each logical pixel maps to one canvas pixel. Coordinates are rounded for drawing. Canvas smoothing is disabled and CSS uses pixelated scaling. DOM controls and labels stay at screen resolution.

**Machines**

The renderer assembles an eight-frame sprite sheet once from authored pixel rows, limb poses, wheel spokes, rotors and industrial chassis details. Each machine has a 52 × 40 cell and a shared deck baseline. The archive and results reuse those sprites.

| Machine | Colour |
| --- | --- |
| Runner | Ivory armour |
| Drone | Lime housing |
| Racer | Orange |
| Demolisher | Yellow |
| Magnet | Pink coils |

**Wired press**

A press the signal can possess has two cyan cables down its column with pulses running along them and a cyan socket on its head. The cables brighten and blink white while the press is in reach with a surge. An eligible press gets the usual corner brackets around its head and the cyan PRESS tag when selected. While the signal is inside, the cyan core and pointer sit in the head, its hazard band turns cyan and a thin bar above it shows the time left. A drop slams the teeth to the deck in 0.07 s with an orange blast and sparks, holds for 0.15 s, then rises over 0.2 s and stays up in steel grey, spent.

**Depth and motion**

The title illustration and distant factory panorama are original generated artwork. The renderer samples the panorama into a cached pixel layer. Tanks, hanging cables, cooling fans, deck rails and moving equipment scroll at separate speeds. Transport adds a train behind the play surface, and Security adds scanning lights. Hazard colours stay consistent across sector lighting changes.

Each sector has working props behind the deck: welding arms in Assembly, container stacks in Transport, and ceiling turrets and alert monitors in Security. The finales change the scene. Line collapse pours molten metal and drops girders, Convoy raid adds haulers and a gunship searchlight, and Full lockdown closes blast shutters under red strobes. Dark pipework passes in front of the play surface, clear of every lane.

## Interface and feedback

- **Targeting:** a solid downward pointer stays above the active body. White corners mark other destinations, and the cyan name marks the selected one. Red targeting corners close on a body a patrol has locked.
- **Surge:** a banked surge draws a breathing ring of white and cyan pixels around the core, adds *Surge* to the Overclock readout and blinks its underline.
- **Paybacks:** orange means a live abandoned body or a payback. Live bodies get an orange outline and a shrinking bar. Awards print where they were earned and merge when one blast pays several times.
- **Impacts:** a handoff draws short branching arcs between endpoints. Speed extends exhaust and streaks. Impacts kick out fragments while the world keeps moving, and a wrecked machine breaks into pieces of its own sprite.
- **HUD:** score, chain timer, payback streak, Overclock, the ability bar, the ghost comparison and contract progress. Sector and finale titles appear for two seconds between the HUD and the highest flight lane.
- **Layout:** landscape only. Portrait shows a rotate prompt and suspends the run. Touch controls sit below the deck inside the safe area.
- **Reduced motion** suppresses screen shake, title embers, speed streaks, afterimages and the lockdown strobe. Electrical arcs, hazard animation and hit feedback stay visible.

## Audio

One looping drum-and-bass track plays under synthesized layers. Overclock opens a filter and adds percussion in three steps, finales add a kick and a backbeat, and filtered noise rises into each exit. Losing a body muffles the music and explosions duck it. Effects are synthesized, panned by position, and payback notes climb with the streak. See [Audio licenses](AUDIO_LICENSES.md).

## Asset sources

- The title illustration and factory panorama originals are in `art/escape.png` and `art/foundry.png`. The build ships WebP copies at quality 0.9 from `public/`.
- App icons are drawn from the Runner sprite.
- Machine sprites, props and effects are drawn in code.
- The music is a CC0 track recorded in [Audio licenses](AUDIO_LICENSES.md).
