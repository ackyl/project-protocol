# Project Protocol — Visual direction

## Intent

A colourful industrial escape at speed. Cyan identifies the signal, the targeted host and the handoff, so the player can always read which machine they are in while the camera catches up.

## Signal run

The default game takes place at night in the rain. Follow the cyan corners, pointer and bright core on the moving machine. Road vehicles turn gold when occupied. Orange marks a dangerous machine left behind. White and red stripes mark roadblocks. Blue and red lights distinguish the patrols.

- City blocks have violet roofs, neon signs, window lights and reflections in the cross streets. Buildings fit the spaces between roads. Keep the lane markings and crossing edges clear.
- Amber lights, container cranes and power equipment frame the two working tracks in the rail yard. The harbor has blue bridge piers, dark water, boats and buoy lights. Boats and scenery are decorative.
- Two layers of rain pass over the scene. Headlamps turn with cross traffic, boosts leave twin cyan jets, and the signal trails light along its arc. Sparks and warm light spread from impacts. Reduced motion keeps the street lamps steady, freezes the decorative rotors and removes rain, exhaust particles, speed trails and shake.
- The view is 340 world pixels tall at normal landscape ratios. The canvas uses up to two device pixels per CSS pixel, dropping to one during sustained slow rendering. The menus, HUD and touch controls use screen resolution and dark backplates for contrast.
- The [art notes](../art/signal-run.md) link to the title illustration and both tile sheets and record their generation prompts. The machines and lighting are drawn in code.

## Classic side-scroller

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

**Depth and motion**

The title illustration and distant factory panorama are original generated artwork. The renderer samples the panorama into a cached pixel layer. Tanks, hanging cables, cooling fans, deck rails and moving equipment scroll at separate speeds. Transport adds a train behind the play surface, and Security adds scanning lights. Hazard colours stay consistent across sector lighting changes.

Each sector has working props behind the deck: welding arms in Assembly, container stacks in Transport, and ceiling turrets and alert monitors in Security. The finales change the scene. Line collapse pours molten metal and drops girders, Convoy raid adds haulers and a gunship searchlight, and Full lockdown closes blast shutters under red strobes. Dark pipework passes in front of the play surface, clear of every lane.

## Classic interface and feedback

- **Targeting:** a solid downward pointer stays above the active body. White corners mark other destinations, and the cyan name marks the selected one. Red targeting corners close on a body a patrol has locked.
- **Paybacks:** orange means a live abandoned body or a payback. Live bodies get an orange outline and a shrinking bar. Awards print where they were earned and merge when one blast pays several times.
- **Impacts:** a handoff draws short branching arcs between endpoints. Speed extends exhaust and streaks. Impacts kick out fragments while the world keeps moving, and a wrecked machine breaks into pieces of its own sprite.
- **HUD:** score, chain timer, payback streak, Overclock, the ability bar, the ghost comparison and contract progress. Sector and finale titles appear for two seconds between the HUD and the highest flight lane.
- **Layout:** landscape only. Portrait shows a rotate prompt and suspends the run. Touch controls sit below the deck inside the safe area.
- **Reduced motion** suppresses screen shake, title embers, speed streaks, afterimages and the lockdown strobe. Electrical arcs, hazard animation and hit feedback stay visible.

## Classic audio

One looping drum-and-bass track plays under synthesized layers. Overclock opens a filter and adds percussion in three steps, finales add a kick and a backbeat, and filtered noise rises into each exit. Losing a body muffles the music and explosions duck it. Effects are synthesized, panned by position, and payback notes climb with the streak. See [Audio licenses](AUDIO_LICENSES.md).

## Classic asset sources

- The title illustration and factory panorama originals are in `art/escape.png` and `art/foundry.png`. The build ships WebP copies at quality 0.9 from `public/`.
- App icons are drawn from the Runner sprite.
- Machine sprites, props and effects are drawn in code.
- The music is a CC0 track recorded in [Audio licenses](AUDIO_LICENSES.md).
