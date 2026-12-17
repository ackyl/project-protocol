# Visual direction

Cyan identifies the signal, targeted host and handoff. A solid downward pointer stays above the active body. White corners mark other destinations. The core, colored chassis and electric trail make the current host readable while the camera catches up.

## Pixel grid

The world uses a 326-pixel reference height in landscape, with a minimum width of 352 logical pixels. Portrait shows a rotate prompt. Touch controls sit below the deck inside the safe area. Each logical pixel maps to one canvas pixel. Coordinates are rounded for drawing. Canvas smoothing is disabled and CSS uses pixelated scaling. DOM controls and labels stay at screen resolution.

The renderer assembles an eight-frame sprite sheet once from authored pixel rows, limb poses, wheel spokes, rotors and industrial chassis details. Each machine has a 52 × 40 cell and a shared deck baseline. The archive and results reuse those sprites. Runner armor is ivory, Drone housings are lime, the Racer is orange, the Demolisher is yellow and the Magnet has pink coils.

## Depth and motion

The title illustration and distant factory panorama are original generated artwork in public/escape.png and public/foundry.png. The renderer samples the panorama into a cached pixel layer. Tanks, hanging cables, cooling fans, deck rails and moving equipment scroll at separate speeds. Transport adds a train behind the play surface. Security adds scanning lights. Hazard colors stay consistent across sector lighting changes.

A handoff draws short branching arcs between endpoints. Speed extends exhaust and streaks. Impacts kick out fragments while the world keeps moving. Reduced-motion settings suppress screen shake, title embers, speed streaks and afterimages. Electrical arcs, hazard animation and hit feedback stay visible.
