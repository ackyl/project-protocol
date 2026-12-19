# Project Protocol — Visual direction

## Intent

A colourful industrial escape at speed. Cyan identifies the signal, the targeted host and the handoff, so the player can always read which machine they are in while the camera catches up.

## Signal run

The game takes place at night in the rain. Follow the cyan corners, pointer and bright core on the moving machine. Road vehicles turn gold when occupied. Orange marks a dangerous machine left behind. White and red stripes mark roadblocks. Blue and red lights distinguish the patrols.

- City blocks have violet roofs, neon signs, window lights and reflections in the cross streets. Buildings fit the spaces between roads. Keep the lane markings and crossing edges clear.
- Amber lights, container cranes and power equipment frame the two working tracks in the rail yard. The harbor has blue bridge piers, dark water, boats and buoy lights. Boats and scenery are decorative.
- Two layers of rain pass over the scene. Headlamps turn with cross traffic, boosts leave twin cyan jets, and the signal trails light along its arc. Sparks and warm light spread from impacts. Reduced motion keeps the street lamps steady, freezes the decorative rotors and removes rain, exhaust particles, speed trails and shake.
- The view is 340 world pixels tall at normal landscape ratios. The canvas uses up to two device pixels per CSS pixel, dropping to one during sustained slow rendering. The menus, HUD and touch controls use screen resolution and dark backplates for contrast.
- The [asset notes](../art/signal-run.md) document the generated main menu hero and both tile sheets. The machines and lighting are drawn in code.

## Main menu

The left panel shows the cyan signal jumping between cars on a wet road below the rail line. The right panel pairs the title with Start and three quick instructions on a navy ground. The cyan action color carries into the HUD. In portrait, a rotate prompt takes the place of the playable scene and preserves the current run.

## Audio

The looping drum-and-bass score carries the pace. Synthesized cues distinguish vehicle actions, impacts, transfers and close patrols. See [Audio licenses](AUDIO_LICENSES.md).
