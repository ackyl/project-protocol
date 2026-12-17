# BODY//HOP development status

[The sprint tracker](DEVELOPMENT_SPRINT.md) records each chunk of work and its measurements. This page describes the current build and what has not been checked.

## Current build

Five machines, five security units, 37 encounter patterns across three sectors with staged finales, fourteen mods in five families, nine contracts, armed bodies and paybacks, the machine archive, daily routes, shared links, best-run ghosts, feats, keyboard, touch and gamepad input, and local records. One looping track plays under synthesized percussion and effects.

## Verification on Windows with Node 24

| Check | Observed result |
| --- | --- |
| npm run typecheck, npm run build | Passed. The bundle is about 293 kB of JavaScript, 96 kB compressed |
| npm run test | All 57 tests passed. They include 64 full routes with the conservative driver, 32 compared with the throwing driver, and 220 runs with pilots of different skill |
| Wider simulation study | 512 seeds with each scripted driver all escaped on the current layouts. Pilot results are in the tracker under 13 and mod results under 11 |
| npm run preview in desktop Chromium | Checked play, mod cards, bonus pick, pause, loss and escape at 1280×720, and the same panels with an emulated touch pointer at 932×430 and 667×375. Play was also checked at 1024×768 |
| Shortcuts, daily route and gamepad | R, N and 1 to 3 worked by key events, and a mocked standard gamepad covered focus, action, possession and pause |
| Ghosts | Two full runs of one route through the live loop, with the frame clock advanced by script. The tape survived a reload |
| Offline copy | With the preview server stopped, a reload brought back the title, fonts, art, music file and a shared route. Two rebuilds replaced the older copies |
| Game speed | At 70%, simulation time advanced at 0.70 of real time over ten seconds. The escape counted and the best score, best time and ghosts did not change |
| Records | A saved book from the previous scoring kept its wins, chain and settings and reset its best score |
| Audio | Offline renders peaked at 0.79 of full scale with no clipped samples |
| Drawing cost | About 1 ms per 580×326 frame on the development machine in three sampled scenes |

## Limits

Installing to a home screen has not been tried on any device. No physical phone, controller, vibration, Safari or speaker listening test has been done on this build. Firefox and WebKit were last checked on the original release. Sector tints no longer use a canvas filter that Safari lacks, but the replacement has only been seen in Chromium. Pilot and mod results come from a model of a player, so perceived difficulty and balance need human review. Frame pacing during live play could not be measured in the embedded browser, which throttles animation when hidden. The simulation uses simple contact bounds, vertical lifts and horizontal rails. Route replay restores the layout, offers and contracts, with timing and input left to the player. Records stay in the current browser profile and origin.
