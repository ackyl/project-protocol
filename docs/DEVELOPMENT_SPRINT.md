# BODY//HOP action sprint

All listed chunks are complete.

## Baseline at 38a2ea1

Normal-speed Chrome opening with keyboard input. Runner starts at 96 px/s and cruises at 108. The first host enters reach around 1.8 s. Vault at 1.82 s, first transfer at 2.44 s, boost, transfer, thrust and third transfer by roughly 4.1 s. The first block and shutter supply most of the action. The opening has a long lead-in and no active threats. The previous full reference route recorded 27 hops in 42.6 s (0.63/s). Speed cap 222. Portrait squeezed the approach view and landscape buttons fell to 44 px.

## Sequence

01 landscape • 02 velocity • 03 pursuit • 04 encounters and pacing • 05 bodies • 06 builds and contracts • 07 art and audio • 08 balance and QA • 09 targeted polish • 10 reasons to replay • 11 first sector and mods • 12 feats • 13 security sector • 14 browser paths • 15 new openers. Entries below record completed work. Unlisted later chunks are pending. Test screens are browser emulations on Windows. Physical devices and perceived difficulty need human review.



## 01 · Make mobile play landscape-first with rotation pause and safe thumb controls

Portrait suspends the simulation and audio without changing the underlying menu or manual pause. Chrome preview verified rotation during play and pause, restart, direct taps and Possess at 667×375, 844×390 and 932×430 plus 1280×720 desktop. Fullscreen entered in Chrome. Physical screen locking depends on browser support. Typecheck, 10 tests and build passed. Moving traffic targeting will be exercised in the speed pass.



## 02 · Accelerate the opening chain and carry momentum through electric transfers

On 64 identical seeds, baseline mean speed was 179 px/s with 42.40 s runs. Raising cruise alone by 35% gave 198 px/s. Tuned cruise, new bursts, 332 cap, 248 reach and faster camera yielded 278 px/s, 28.83 s, 26.83 hops, 52.83 input events and 9.59 smashes per run. Longest action gap fell from 4.05 to 2.52 s. All cleared. Normal-speed Chrome keyboard and moving Racer taps plus thumb hops at all three landscape sizes passed on preview. Typecheck, 10 tests and build passed. Longer runs follow in 04.



## 03 · Add five security threats with chassis locks, ramming and hijacks

Pursuit, Interceptor and Enforcer can be hijacked. Hunters punish staying in one body. Jammers suppress rear reuse without removing the forward path. The pressure schedule escalates by sector. Chrome preview touch play stole the first pursuer during its dive. Added lock, decoy, ramming and interference checks. All 14 tests, typecheck and build passed.



## 04 · Build 16 new encounters and three pursuit finales into 4 km escape routes

83 chunks per escape. All 64 reference seeds and a separate 64-run alternate strategy cleared. A normal-speed automated Chrome run using keyboard events and live decision data escaped route 18554D in 93.8 simulation seconds, 89 hops, 1,078,644 points. Typecheck, 14 tests and build passed. In a 32-run sample, the reference line stayed hot for 92 of 94 seconds and scored zero decoy kills. Address trap opportunities in 05 and Overclock saturation in 08.



## 05 · Arm bodies left mid-ability and pay for what they destroy

Added a Runner slam, Magnet pulse, ramps, fuel tanks, armed chassis and an escalating payback award with callouts in the world. Eight new encounters bring the pool to 37 and put fuel into each finale. On 256 identical seeds, the reference line averaged 19.1 paybacks and 10.6 decoy kills per run, up from zero decoy kills. Firing the current ability before each hop raised that to 30.6 and 18.9. Both lines cleared all 256 in about 95 s. Runs still sit above 75 Overclock 98% of the time, and the throwing line scores only 7% more. Both go to 08. Dev server checks at 1280×720 and 667×375 touch covered the blast, ramp, callouts, help and results. Typecheck, 23 tests and build passed.



## 06 · Pair fourteen mods in five families with nine sector contracts

Doubled the mod pool with changes to how abandoned bodies, hops and Overclock behave. Every card now carries the next sector's contract, and fulfilling one grants a second pick. Goals came from sector tallies over 128 seeds. The reference line meets Demolition in 46%, 11% and 31% of sectors while the throwing line meets it in 100%, 91% and 61%. Thief needs a hijack and neither line attempts one. Both lines still cleared 256 of 256. Preview checks at 1280×720 and 667×375 touch covered the cards, bonus pick and contract line. Typecheck, 34 tests and build passed.



## 07 · Stage the three finales and lock layered percussion to the track

Added sector props, finale scenes, a title banner, a foreground layer, sprite shards and positional audio with a limiter. The first banner covered the Drone lane, so it now sits above it. Sixteen-second offline renders of the opening and the first finale peaked at 0.69 and 0.79 with no clipped samples, and 0.79 with both sliders at full. Nobody has listened to the new layers through speakers. Drawing a 580×326 frame took 2.6 to 4.1 ms across all sectors and finales in desktop Chromium. Typecheck, 34 tests and build passed.



## 08 · Remove unfair encounters and make Overclock an earned peak

The scripted driver knows every answer, so it could not show which encounters were unfair. A new pilot reads hazards with a reaction error and a miss rate. With perfect reactions it still died in 58% of runs, nearly all to Drones that led straight into a press and Magnets with about 0.03 s to latch. Sixteen layouts changed. Escapes over 400 seeds are now as follows.

| Pilot | Timing error, misses | Escapes | Average score | Time above 75 Overclock |
| --- | --- | ---: | ---: | ---: |
| Perfect | none | 400 | 1,765k | 79% |
| Expert | 0.10 s, 1% | 385 | 1,921k | 85% |
| Good | 0.16 s, 3% | 233 | 1,312k | 77% |
| Casual | 0.24 s, 8% | 47 | 364k | 35% |
| Novice | 0.34 s, 15% | 3 | 63k | 7% |

The scripted lines now spend 21% and 29% of a run above 75, down from 98%, and throwing bodies scores 24% more than leaving them cold, up from 7%. The chain bonus stops growing at 20 links. Contract goals were reset so the casual pilot meets most of them between a third and two thirds of the time. Scripted lines cleared 1,024 of 1,024. The pilots are a model. Real players may differ.



## 09a · Add one-key replays, gamepad play, daily routes and shared links

R replays, N starts a new route and 1 to 3 pick a mod, with a short guard against keys mashed during a crash. The HUD shows time left on the chain and the payback streak. The first five runs get hints about throwing bodies. Results use two columns on wide screens because the longer sheet had started to scroll at 720p. Keyboard shortcuts, daily start and a mocked standard gamepad were exercised on the production preview. No physical controller or phone vibration was tested. Typecheck, 41 tests and build passed.



## 09b · Copy repeating scenery from painted tiles

Foundry blocks, pillars and deck plates are painted once per sector and then copied. On the same three frames, drawing fell from 1.5, 1.7 and 2.0 ms to 1.1, 0.9 and 1.0 ms. A pixel comparison found at most 0.7% of pixels changed, at the top edge of the pillars and in the antialiasing of their numbers. Checked at 1280×720 and 667×375. Typecheck, 41 tests and build passed.



## 10a · Race a ghost of your best run

Every run is recorded and the best of each recent route returns as a checkerboard silhouette. The HUD compares score at the same point of the route, because comparing by time would punish slower, richer lines. The first version flashed false leads of up to 53,000 when a payout landed between samples. Anything inside the span of two samples now counts as level. A full tape takes about 36 kB and four are kept. Two contract texts were shortened after one ran into the payback counter at 667×375. Both sizes were checked through the live loop with a scripted frame clock. Typecheck, 46 tests and build passed.



## 10b · Add an offline copy, smaller art and slower game speeds

The two background images went from 4.6 MB to 0.7 MB as WebP. Crops at three times size looked the same, with a mean channel error under 4 of 255. The PNG originals moved to art/. A post-build step writes a worker that keeps the whole game for offline play, and a manifest opens installed copies full screen in landscape. Game speed can drop to 85% or 70% for players who need more time to read hazards. Those runs are unranked. Settings gained a two-column layout after it started to scroll at 667×375. Offline reload and a 70% run passed on the production preview. Installing on a phone was not tested. Typecheck, 47 tests and build passed.



## 11 · Ease the first sector and rebalance the mods

The pilots from 08 were used to ask two new questions. Where do weaker players stop, and what is each mod worth?

Only 9% of novice runs and 55% of casual runs got past the first sector. Three patterns that drop a Drone straight at a wall caused most of that, so they now start in the second sector. Most other losses were wrecks with no host inside the rescue reach. That reach now starts 130 pixels longer than normal and shrinks to 90 and 50. Novices pass the first sector in 64% of runs and casual players in 86%. Escapes over 400 seeds are now as follows.

| Pilot | Escapes before | Escapes now | Average score |
| --- | ---: | ---: | ---: |
| Perfect | 400 | 400 | 2,016k |
| Expert | 385 | 389 | 2,172k |
| Good | 233 | 309 | 1,692k |
| Casual | 47 | 62 | 637k |
| Novice | 3 | 9 | 199k |

Each mod was then forced into the same 500 seeds from the second sector on and compared with no mod. Phase had raised casual escapes from 5% to 77%, while Capacitor, Redline and Lifeline changed nothing. After several passes the gains are closer. Figures are for the good pilot, and differences under about 4 points are noise.

| Mod | Escape rate | Score | Mod | Escape rate | Score |
| --- | ---: | ---: | --- | ---: | ---: |
| Phase | +33 | +8% | Cascade | 0 | +15% |
| Redline | +27 | +3% | Salvage | −1 | +14% |
| Lifeline | +26 | +7% | Slipstream | +1 | +11% |
| Spoofer | +16 | +2% | Kickback | −2 | +11% |
| Relay | +5 | +11% | Inertia | −3 | +9% |
| Flywheel | +1 | +15% | Capacitor | +2 | +6% |
| Warhead | 0 | +4% | Feedback | −5 | +5% |

Survival mods still lead because most runs end on a single unrescued wreck. Both scripted lines cleared 256 of 256. Mod cards and the Phase markers were checked at 667×375. Typecheck, 53 tests and build passed.



## 12 · Add fourteen feats

Feats are one-run goals kept in the record book. New ones show on the results sheet and the full list is in the archive. Goals were set from 300 runs per pilot. Novices meet the first two in 99% and 52% of runs. Casual players reach 100 Overclock in 91%, a ×12 payback streak in 25% and three contracts in 5%. Only the expert escapes in under 75 seconds, in 42% of runs. Slowed runs cannot earn the score, time or ghost feats. A scripted run on the production preview earned five and kept them through a reload. The archive was checked at 1280×720 and 667×375. Typecheck, 57 tests and build passed.



## 13 · Give three security encounters room to react

Casual pilots wrecked in over 40% of their meetings with Blackout and Relay and 35% with Decoy. Blackout's rail came into reach about a fifth of a second before a blast door. Relay and Decoy put the next wall 22 and 40 pixels behind a shutter the player had just broken. Moving the rail and both shutters brought those rates to 27%, 8% and 26%.

| Pilot | Escapes of 400 after 11 | Escapes now |
| --- | ---: | ---: |
| Perfect | 400 | 400 |
| Expert | 389 | 392 |
| Good | 309 | 348 |
| Casual | 62 | 113 |
| Novice | 9 | 17 |

Both scripted lines cleared 512 of 512. The mod table under 11 was measured before this change. A gamepad can now move the volume sliders. Blackout and Decoy were viewed at 1280×720. Typecheck, 57 tests and build passed.



## 14 · Remove two browser-specific drawing paths

Safari does not offer canvas filters, so the second and third sectors would have lost their backdrop colors there. The same color math now runs once per sector in every browser and matches the Chromium filter to within 1 of 255, in 2 to 6 ms. The ability bar no longer uses a meter element that each engine styles differently. A long press during play no longer opens a menu. No Safari or Firefox engine was available on this machine, so neither fix has been seen there. Typecheck, 57 tests and build passed.



## 15 · Add three first-sector encounters

Chunk 11 moved three patterns out of the first sector, so three new ones replace them. Drag lines up three shutters for a single Racer boost. Bowling sends a Demolisher over two blocks and through a blast door. Tanker chains three fuel tanks. Drag and Bowling join the opening set, which now draws five of seven. Casual pilots wrecked in none of their Drag and Bowling meetings and 4% of Tanker meetings. Both scripted lines cleared 512 of 512, and pilot escapes stayed within noise at 400, 350 and 110 of 400 for perfect, good and casual. Explosions set off together are now drawn 0.07 s apart. All three were viewed at 932×430. Typecheck, 57 tests and build passed.
