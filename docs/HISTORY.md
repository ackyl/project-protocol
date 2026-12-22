# Project Protocol — History

## Milestones

Project Protocol began as *The Cinder Run*, a one-delivery space-smuggling game. It was rebuilt in `5aeff28` as a factory side-scroller under the working title *BODY//HOP*. **Signal Run**, a top-down escape, followed the highway-chase experiment. **Project Adam**, an investigation game, replaced it. The current game is **Skydrifters**. The earlier side-scroller used the `body-hop` prefix for records, ghosts and daily routes.

| Commit | Milestone |
| --- | --- |
| `180587a` | Playable one-delivery Cinder Run slice: two decks, cargo, a surge, customs and a ledger |
| `581f31d` | Presentation redesigned as a full-screen game |
| `b0824ff` | Guided tutorial, bio specimen, hull breaches and lighter rendering |
| `fe51f33` | Cinder Run redesigned around mixed freight and customs evidence |
| `5aeff28` | Rebuilt as a three-sector possession roguelite |
| `38a2ea1` | Cross-browser checks, route stress tests and the checkpoint workflow; baseline for the action sprint |
| `820adf3`–`f1836d0` | Action sprint chunks 01–15 (see [Development status](DEVELOPMENT_STATUS.md)) |
| — | Documentation standardized under the Project Protocol name (2026-12-19) |
| `125ef71` | Signal Run replaces the highway experiment with a top-down escape |
| `f6aaab5` | Removed the side-scroller entry point from the public game |
| `57bb842` | Standard menu with generated Signal Run hero art |
| `9abea32` | Rebuilt as **Project Adam**, a three-case investigation game |
| `209c6cd` | **Skydrifters** Phase 01: shop, chart, portraits and a demo visit |

The earlier side-scroller references are available in the previous documentation snapshot. [Game design](https://github.com/ackyl/project-protocol/blob/57bb842/docs/GAME_DESIGN.md) · [Mechanics](https://github.com/ackyl/project-protocol/blob/57bb842/docs/MECHANICS.md) · [Visual direction](https://github.com/ackyl/project-protocol/blob/57bb842/docs/VISUAL_DIRECTION.md) · [Architecture](https://github.com/ackyl/project-protocol/blob/57bb842/docs/ARCHITECTURE.md) · [Audio](https://github.com/ackyl/project-protocol/blob/57bb842/docs/AUDIO_LICENSES.md)

## Original briefs

These records capture the original requests and the earlier Cinder Run design. Later approved decisions and the current rules are tracked in the active design and mechanics docs.

<details>
<summary>Original kickoff brief (ASTRA_KICKOFF_PROMPT.md at fe51f33)</summary>

```markdown
# Astra Kickoff Prompt — Project Protocol

You are the lead gameplay engineer, systems designer and UI implementer for **Project Protocol**, a mobile-first, single-player browser game. You are working from a new repository containing design and agent instruction documents but no application implementation.

**First, read these files completely and reconcile their responsibilities:**
- `AGENTS.md`
- `docs/HIGH_LEVEL_GAME_DESIGN_DOCUMENT.md`
- `docs/MECHANICS.md`
- `docs/ARCHITECTURE.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/DEVELOPMENT_STATUS.md`
- `README.md`

Treat the [high-level GDD](docs/HIGH_LEVEL_GAME_DESIGN_DOCUMENT.md)'s confirmed decisions as immutable design constraints. Treat the concrete numbers and prototype behaviors in MECHANICS as adjustable **initial defaults**, not new promises about the final game. Do not ask for additional design clarification where the docs already give a viable implementation. Make sensible, scoped choices and record them.

## Mission
Build and verify **a complete playable one-delivery vertical slice** in this folder, not just architecture, a proposal, UI mockups or code scaffolding. The experience is a desperate courier physically moving through a two-floor ship while dangerous cargo and a highway emergency compete for attention, followed by timed customs concealment, an interactive search, and a financial result.

The slice must contain:
1. A start/contract screen and a responsive, entirely visible, two-floor side-view ship.
2. Walk and ladder movement, with touch and keyboard controls; no jumping.
3. Physically located cargo that can be picked up, carried, dropped, moved and stowed. Two distinctive items: unstable Volatile Cell and detectable Signal Crate; three cargo slots, one shielded.
4. Ninety seconds of continuous highway travel, with clear HUD warnings and an unavoidable scripted power surge. A nearby station initiates a short timing minigame to repair the fault; the world clock continues while doing it.
5. Twenty seconds of customs preparation to relocate/conceal cargo, then an **interactive sequential inspection** grounded in actual ship cargo locations. Give the player understandable choices to inspect, bribe or surrender, and make their outcomes authoritative and testable.
6. Successful or reduced delivery payout, financial ledger, and distinguishable death/arrest/damage/debt consequences. A restart returns to a clean state without refreshing the page.
7. Real useable responsive controls and feedback, not decorative or inert buttons.

## Implementation rules
- Stack: React, React DOM, strict TypeScript, Vite official React plugin, Vitest, plain CSS, npm + committed package-lock. Static `dist/` suitable for Vercel. Choose currently compatible versions and document required Node version.
- Use a **Canvas 2D ship renderer** with React for panels/HUD/menus. Keep all authoritative gameplay logic free from React, DOM, Canvas and browser APIs. Do not introduce a game engine or physics library for this small slice.
- Model phases explicitly and perform validated state transitions through typed commands. Invalid commands must not mutate authoritative state. Separate held movement inputs from discrete context commands.
- Use a fixed simulation step, cap accumulated elapsed time after inactive tabs, and seed randomness. A fixed seed and a fixed sequence of inputs/ticks must reproduce the same result.
- Keep all timings, economy, cargo properties, hazard damage and movement speeds centralized. Use data-driven cargo/slot definitions and accessible feedback. Render consistent states across UI and Canvas.
- Give player actions immediate visible feedback; use original geometric/cartoon sci-fi placeholder art with a **colorful, grimy retro-futuristic** treatment. Do not force Project Dungeon's monochrome palette onto this game. No dependence on remote assets.
- Make the ship legible in portrait view, with thumb-reachable buttons, safe-area support, short-screen handling and no accidental page scroll during movement input. Add keyboard focus states and respect reduced motion.
- If adding sound, use simple Web Audio cues only, initialized after user gesture, and a mute toggle. Do not use unlicensed music.
- Do not implement the full five-day loop, upgrades, accounts, multiplayer, combat, jumping, procedural generation, pathfinding customs officers, or other scope creep. The weekly debt quota is thematic context, not a finished campaign system.

## Execution sequence
Follow `docs/IMPLEMENTATION_PLAN.md` from M1 through M4. Implement actual functionality and tests at each milestone. Ensure the project runs after each milestone. Fix failures before moving forward.

Build tests for:
- Phase transitions and a complete successful delivery.
- Walk/ladders and action proximity, including invalid commands.
- Cargo pickup/drop/stow, slot occupancy, volatile risk, shielded detection.
- Highway progression, scripted hazard, station minigame success/miss and hull death.
- Customs prep countdown, inspection order, bribe affordability, surrender, detection and arrest.
- Payout/ledger accounting, loss consequences and clean restart.
- Reproducibility with a fixed seed and deterministic timestep inputs.

## Required verification
After implementation run **all of**:
- `npm install`
- `npm run typecheck`
- `npm run test`
- `npm run build`
- `npm run preview` and inspect the served production build.

Also manually play the complete journey in the actual browser, checking at least narrow portrait (~390×844), short portrait (~375×667), and desktop layouts if browser tools are available. Exercise touch/mouse and keyboard flows where tooling supports them. Verify that the game is not simply visually functional but that actions mutate the proper authoritative state. If browser tooling isn't available, explicitly say so and do not present browser checks as passed.

## Documentation and completion report
Update README with **real** setup, tested Node version, controls and deployment instructions. Update MECHANICS with final implemented tuning and rules; ARCHITECTURE with actual implementation choices; DEVELOPMENT_STATUS with finished milestones, commands actually run, browser checks actually done, known issues and remaining work. Preserve the user's high-level GDD intent.

Finish with a concise report covering:
- What's playable and how to play.
- Any design assumptions or deviations.
- Exact typecheck/test/build results and whether the production preview was verified.
- Remaining bugs and intentionally deferred features.

**Do the implementation now. Do not stop after planning.**
```

</details>

<details>
<summary>Cinder Run implementation plan (docs/IMPLEMENTATION_PLAN.md at fe51f33)</summary>

```markdown
# Project Protocol — Vertical Slice Implementation Plan

> **Status: complete.** All four milestones and the completion checks are done. M4 presentation was later replaced by the game-first redesign and a performance pass. Results and what remains unverified are in [Development status](DEVELOPMENT_STATUS.md). This file is kept as the original delivery plan.

Astra should execute **all** milestones below during the kickoff, not stop at scaffolding or a design document. Prioritize a playable vertical slice over polish. Keep each milestone working before proceeding.

## M1 — Foundation and visible ship
- Initialize strict TypeScript React/Vite/Vitest project with documented npm scripts and lockfile.
- Ship fully visible, two floors, ladder, maintenance console, slots, distinct cargo, responsive HUD and touch/keyboard inputs.
- Character walk and ladder motion; authoritative proximity checking; no jumping.
- Test walk/climb, floor constraints, item reachability.

## M2 — Cargo and concurrent survival pressure
- Implement pickup, carry, drop, slot placement/removal, cargo warning behavior, one shielded slot.
- Start a 90-second highway run. Script a power surge. Add a station timing minigame that runs without pausing transit.
- Demonstrate cargo and ship risk occurring at the same time.
- Test invalid interactions, cargo behavior, hazard timing, and successful/failed repair.

## M3 — Customs, delivery and consequences
- Implement timed 20-second customs preparation, then interactive sequential inspection of ship locations/slots.
- Implement inspection, bribe/surrender choices, seeded detection and arrest consequences.
- Implement delivery payout, damaged-ship adjustment, ledger, death, arrest, debt warning and restart.
- Test one successful full run plus detection, death and invalid bribe branches.

## M4 — Polish and verification
- Clear warnings, contextual cues and concise first-play control guide.
- Minimal original effects/optional Web Audio cues, mute and reduced-motion support.
- Check all states at ~390×844, ~375×667 and desktop viewport sizes using available browser tools; fix interaction and overflow defects.
- Run typecheck, Vitest, build, locally served production preview; record actual results in DEVELOPMENT_STATUS.

## Completion checks
- One full playable journey can be performed in the browser, from contract acceptance to an outcome and restart.
- Cargo and ship emergencies create genuine competing demands.
- All mandatory actions work via touch and mouse; keyboard controls are usable.
- Customs is a player-interactive phase grounded in actual ship/cargo state, not a random post-transit modal.
- No dead buttons, placeholder-only interactions, silently ignored valid commands, or fake test results.
- Out-of-scope five-day economy and additional cargo/hazards are clearly listed as future work, not reported as implemented.

## Chunk 2 — FTUE and gameplay depth (complete)
- Guided first delivery with large paused panels, demonstrations, skip/replay and `localStorage` completion.
- Hull breach emergency with an ordered-rivet repair distinct from the phase lock.
- Bio Specimen cargo with containment, pulses and a 50% rack detection chance.
- Seeded hazard director (surge + impact, separated or deliberately overlapped), next run vs replay route.
- Feedback: cargo status strip, distinct emergency colours and sounds, stacked callouts.
- Verification and results: [Development status](DEVELOPMENT_STATUS.md).

## Chunk 3 — mixed-manifest redesign (complete)

1. Establish a paired rack and evidence-led customs on the existing ship. Verify clearance, citation, surrender, confiscation, and arrest.
2. Tie the cask’s persistent evidence to the power fault. Extend the freighter, follow the courier, and surface offscreen activity.
3. Update the guided delivery and settlement. Verify the production preview on desktop, narrow portrait, and short portrait. Results are in [Development status](DEVELOPMENT_STATUS.md).

## Future — the week (not started)
- Five-day campaign with escalating director settings (more hazards, tighter overlaps, harsher customs).
- Weekly syndicate quota and what happens when it is missed.
- Shop and upgrades between days (for example better racks, a second shielded slot, console tuning).
- Save-game progression for the week.
- Further cargo types and hazards only where they create new two-places-at-once decisions.
```

</details>

<details>
<summary>Cinder Run high-level game design document (docs/HIGH_LEVEL_GAME_DESIGN_DOCUMENT.md at fe51f33)</summary>

```markdown
# GAME DESIGN DOCUMENT

**Game Title:** Project Protocol (working title); The Cinder Run is the playable delivery.

**Game Concept:**
A single-player survival game about an underpaid courier hauling mundane freight and forbidden anomalies through a hostile intergalactic highway. Keep the ship running, assemble a believable mixed manifest, and survive customs when the impossible leaves evidence. The playable scope is one delivery.

**X, But Y:**
*Barotrauma* meets *Papers, Please*, but you’re a desperate space courier surviving one illegal delivery at a time. One courier must cross the ship to fix emergencies, arrange a believable load, and respond when an inspector finds something the paperwork cannot explain.

---

# 1. VISION

## 1.1 Core Experience & Value

- **Core Experience:** Frantic survival through improvisation and prioritization. Two problems demand attention at once, forcing the player to decide which risk can wait.
- **Player Value:** Narrow escapes, mastery of interconnected cargo and ship systems, and financially painful choices whose consequences are visible at settlement.

## 1.2 Core Mechanics & Loop

**Core Mechanics:**
- **Handle:** Pick up, carry, drop, and stow dangerous freight; choose which cargo deserves scarce protection.
- **Repair:** Walk to emergencies and complete short station minigames while transit and other threats continue.
- **Evade:** Build a credible cover load before customs, then permit a search, cite the manifest, or surrender freight during inspection.
- **Manage:** Weigh cargo income against damage, forfeiture, and penalties; longer-term, balance supplies against syndicate debt.

**Core Loop:**

Accept contract → Secure cargo and survive highway travel → Prepare for customs → Make inspection decisions → Deliver or fail → Settle income and penalties → Repeat

Cargo placement shapes both survival and inspection risk. Repairs consume time that could protect freight; a persuasive manifest preserves earnings and surrender can salvage a compromised delivery. The settlement makes those tradeoffs explicit. Shopping between deliveries belongs to the future campaign loop.

**Progression:**
The first delivery teaches one system at a time, then asks players to combine them under pressure. Replaying routes builds mastery; new route seeds vary emergency timing, order, and location. The longer-term arc is five increasingly dangerous days, one significant delivery per day, culminating in a weekly quota. Campaign escalation and upgrades remain future scope.

## 1.3 Scope

**Must Have:**
- One complete browser-playable delivery: contract, highway emergencies, timed customs preparation, interactive search, settlement, and restart.
- A side-view ship with two walkable decks, four compartments, one ladder, and a camera that follows the courier. The courier walks and climbs.
- A four-item manifest with legal, gray-market, and anomalous freight. A paired rack gives legal freight a purpose as cover, and a powered cradle suppresses the anomaly.
- Two distinct emergencies and short repair minigames that create competing demands during real-time transit.
- A skippable, replayable guided first delivery, followed by reproducible routes.
- Distinct consequences for arrest, ship damage, death, and financial shortfall, with readable money accounting.
- Keyboard, mouse, and touch interaction, clear warnings, and readable desktop and phone layouts.

**Not Included:**
- Multiplayer, manual piloting, combat, jumping, elaborate physics simulation, crafting, crew simulation, procedural worlds, or branching story campaigns, forged documents, bribes, or diversion systems in this slice.
- Five-day progression, shops, upgrades, campaign saves, or an enforced weekly quota in the initial delivery. These remain future work; their detailed design is TBD.

---

# 2. IMPLEMENTATION

## 2.1 Gameplay

**Player Interactions:**
The courier walks horizontally and climbs between decks. Cargo must be physically reached, carried one item at a time, and placed in a slot or dropped; it can be retrieved from any slot. Repairs require empty hands and presence at the station or breach. Players use keyboard movement and contextual actions, click or tap destinations and objects, or use touch controls. Customs choices show the evidence and the impending search. The courier can walk to a local docket or freight position during a procedural hold.

**Gameplay Systems:**
- **Ship and cargo:** The rear rack can be hidden behind legal freight, and the front load must explain what the scanner reads. The Choir Cask needs powered containment. Prolonged exposure leaves a persistent echo in a compartment.
- **Highway emergencies:** Travel advances on a real-time countdown. A seeded power fault and hull breach can overlap. Repair uses a timing lock at the console and an ordered rivet sequence at the breach. A power fault also puts the cask’s containment on a clock.
- **Customs:** The courier rearranges freight during timed prep. The officer reviews declarations, traces, and exposed freight, then opens fixtures or adds stops when suspicion escalates. A physical citation or surrender can change the evidence before the scan. Gray-market discovery costs one item and a fine. Forbidden discovery causes arrest.
- **Settlement:** The receipt distinguishes delivered, surrendered, confiscated, and impounded cargo, and lists repairs, duties, and other charges. The slice reports a reserve shortfall as a warning. Players can replay the same route or start a new one.
- **Guided first delivery:** Paused lessons teach loading, cover, and repairs through play. The highway clock holds through the drills. Customs and settlement use normal rules. Training can be skipped or replayed.

**Progression:**
Within one delivery, handling develops into emergency prioritization, then concealment and financial decisions. Across retries, seeded variations test the same capabilities without adding new systems. Future days are intended to increase danger through escalating hazards and customs pressure, with shopping and upgrades between days. Exact escalation, shop contents, and missed-quota consequences are TBD. Detailed prototype rules and tuning live in [Mechanics](MECHANICS.md); delivery order and implemented status live in [Implementation plan](IMPLEMENTATION_PLAN.md) and [Development status](DEVELOPMENT_STATUS.md).

**References:**
- **Barotrauma:** Shipboard survival through local repairs, physical movement, and competing emergencies; adapted to a single courier and compact ship.
- **Papers, Please:** Bureaucratic pressure and costly decisions under authority; here the player is the smuggler facing inspection.

## 2.2 Visuals

**Art Direction:**
Industrial retro-futurist pixel art, scuffed freight stencils, heavy containment hardware, and understated cosmic horror. The inspector records impossible readings in the same dry language used for a missing bale.

**Visual References:**
Project Dungeon informs usability and technical discipline only; its monochrome aesthetic is not the target. Specific external visual references are TBD.

**UI/UX Direction:**
The ship is the main play surface. The compact HUD names compartments and highlights offscreen threats, the courier, and the officer’s next stop. Context prompts show nearby actions. Preparation labels explain cargo exposure and the inspection panel shows suspicion and its causes. The receipt separates delivered cargo and charges.

**Visual Characteristics:**
Keep deck edges, the ladder, and the courier silhouette readable under emergency lighting. Distinguish sealed legal freight, the scraped relay case, and the cask’s narrow acoustic slit. Use restrained warm scanner light, local emergency cues, and a marked echo. Use text and shapes alongside color.

## 2.3 Narrative

**Setting & World:**
A hostile intergalactic highway where dangerous contraband passes through customs checkpoints. The slice follows the freighter Mule–07 on the Cinder Run toward Cinder Gate. Broader geography, history, and era are TBD.

**Narrative Premise:**
The courier is a replaceable contractor under a criminal syndicate’s financial demands. Survive the trip and pass a freight inspection while transporting something that can answer a sound before it happens. The intended campaign ends with the weekly quota coming due; the slice expresses these stakes through a single delivery’s costs and reserve warning.

**Characters:**
- **Courier:** The player’s vulnerable, physically present smuggler, responsible for every urgent task aboard.
- **Customs officer:** The inspecting authority whose search forces costly choices about freight and money.
- **Criminal syndicate:** The source of the weekly financial pressure. Individual members and characterization are TBD.

**Narrative Integration:**
Contracts establish the job; cargo behavior and ship damage create the journey’s incidents. The officer’s movement and inspection choices stage the confrontation aboard the ship. Arrest, a wreck, or clearance plays out before a settlement receipt records the consequences. Environmental machinery and darkly comic framing support the premise without requiring a branching story campaign.

## 2.4 Audio

**Soundtrack:**
Energetic breakbeats and synths support frantic highway survival. Music is future work; the prototype may rely on original procedural sound cues. Specific tracks and phase-dependent arrangement are TBD; do not import copyrighted tracks.

**Sound Effects:**
Mechanical footsteps, cargo clunks, containment warnings, electrical alarms, breach hiss, rivet strikes, the anomalous echo, and customs scans identify actions and threats. Repair, payment, arrest, and wreck cues distinguish outcomes. Sound reinforces readable visual feedback and supports muting.

**Audio References:**
Specific game, artist, and track references are TBD. The established direction is breakbeat energy, synthesized instrumentation, and distinct industrial and cargo warning cues.
```

</details>

<details>
<summary>Cinder Run development record (docs/DEVELOPMENT_STATUS.md at fe51f33)</summary>

```markdown
# Project Protocol — Development status

## Current slice: mixed-manifest Cinder Run

One delivery is playable from the job ticket through settlement and replay. Legal bearing drums explain the signature of a relay bank hidden behind them. The Choir Cask can leave evidence during a power failure that remains after the console is repaired. Cargo placement determines what customs finds, and the courier can physically file a citation or surrender before a scan. The receipt distinguishes complete delivery, partial delivery, impound, and hull failure.

Mule–07 has four searchable compartments, two decks, one ladder, and a player-follow camera. The HUD marks offscreen emergencies, the officer’s destination, and the room with a residual echo. The guided run teaches the new loadout and search and can be skipped or replayed.

### Design and tuning decisions

- The approved follow camera replaces whole-ship framing in active play. The walkable span grew from 298 to 372 units. Transit, prep, and the two repair minigames keep their basic rules.
- A fitted front load blocks a surface view of the rear. Compatible cover creates a corroboratable +1 heat clue. Unmatched heat counts +2 so using the wrong cover can open the rack without a second mistake. An unsupported citation can add the Containment audit.
- A cask remains physically latched when the cradle loses power. Four continuous seconds unsealed record one echo. Shore power stabilizes the cradle at the gate without erasing the trace. Freight still in hand at boarding is set down in place so its search room stays fixed.
- Customs review is untimed. Selecting a response starts one eight-second hold per stop. The officer keeps the same room route during the hold. At maximum suspicion, Containment joins the route if it was not already queued.
- The impact gap on deliberately overlapping routes is 1–4 s. The wider 2–5 s gap produced fewer simultaneous repairs for the scripted courier after the layout changed. The fairness suite exercises 150 routes.
- The current slice uses one fixed manifest and one anomaly behavior. Additional manifests, bribery, forgery, diversion, and the five-day campaign remain future work.

### Verification for the mixed-manifest slice

- `npm run typecheck`, `npm run test` (42 tests in 7 suites), and `npm run build` passed on Node 24.14.1. `npm run preview` served the production build.
- **1280×800 desktop, production preview:** guided route from loading through both repairs, a deeper search avoided by walking to cite the manifest, full cargo payout, and same-route replay.
- **390×844 portrait, production preview:** touch walking, grab, stow, ladder, and a timed surrender that required walking across decks. Partial delivery receipt and restart button visible.
- **375×667 short portrait, production preview:** touch movement and cargo actions, echo after a prolonged fault, escalated Containment search, impound fee, reserve shortfall, and restart button visible.
- **390×844 portrait, development build:** real canvas taps tracked the moving camera, picked up the cask, dropped it through the touch controls, and resealed it in the cradle.
- Browser runs used Chrome with touch emulation and advanced the browser clock between inputs. Physical phones, Safari, Firefox, the audio mix, and an uninterrupted real-time human playthrough remain unverified.

## Historical prototype before the mixed-manifest redesign

The remainder of this file records earlier rules and milestones. For the current rules, see [Mechanics](MECHANICS.md).

## Playable slice

The Cinder Run is complete from contract acceptance to final settlement and restart. Since chunk 2 the player handles three physical cargo items, survives two seeded emergency types, and first-time players are guided through it by an interactive tutorial. The original slice handled two physical cargo items, crosses two decks, repairs a live highway fault, prepares for customs, and makes a separate decision at each search location. The ledger distinguishes cargo income, surrender, arrest, hull damage, death and debt.

## Game-first presentation redesign

The first slice presented the ship as a 480×216 thumbnail inside a dashboard: cards for telemetry, manifest, objectives and controls, with the courier about 20 screen pixels tall. The redesign keeps every rule in `src/game/` and rebuilds the presentation around the ship.

- **The ship is the screen.** A full-viewport canvas with a camera frames Mule-07. The interior was redrawn at a larger scale with distinct rooms: engineering with the power console, crew deck, forward hold, machine room, cargo hold and shield bay, plus engines, cockpit and armour.
- **Readable objects.** Mustard cradles with clamp jaws and status lamps mark the ordinary racks. A teal arch with a shield field marks the shield bay. The cell glows hotter, steams and shakes as it heats and shows cracks after venting. The crate blinks and emits broadcast rings unless shielded. The courier has walk, carry-overhead, ladder-climb and console poses.
- **Emergencies in the world.** The surge flashes the screen, shakes the camera, cuts the lights to red rotating beacons, sparks the bus and console, blows the rack latch and starts an alarm. Hull drain reddens the vignette and adds smoke, scorch marks and fire to the hull. A successful repair flickers the lights back on.
- **Contextual interaction.** Nearest-action prompts float above targets (`E Grab`, `E Stow`, `E Shield`, `E Repair`). Empty slots pulse while you carry cargo. Ladder arrows appear in range. During prep, every item shows a `HIDDEN` / `80% SEEN` / `100% SEEN` tag. Click or tap anywhere on the ship to walk there; click cargo, a slot or the console to walk there and act.
- **Compact HUD.** The HUD shows segmented hull, route progress with the clock (or the customs countdown, or the search pips), the wallet, mute and one short objective line. A faint key legend appears on desktop.
- **Game screens.** The contract is a paper job ticket over the docked ship. The repair is an in-world phase-lock gauge above the console. Customs happens on the ship: the officer boards through the airlock, walks to each stop and scans it with a red beam, while a comm box carries the choice. The result is a printed receipt with a stamp beside the ship as it ended (cleared at the gate, impounded under red and blue lights, or wrecked and listing).
- **Sound.** Original Web Audio cues cover actions, alarms, heat, scans and outcomes. The M key mutes.

### Design decisions and deviations

- **Portrait framing.** A complete side-on hull is too wide for a portrait phone, so portrait frames the entire walkable interior: both decks, every slot, the ladder and the console. Only the engine plumes and the cockpit tip are cropped. Landscape and desktop show the whole hull. This interprets the confirmed decision "entire ship visible on one screen" as every playable space being visible without scrolling.
- **Inspection pacing.** Inspect resolves 0.9 s after the officer reaches the stop, so the scan is visible before the roll. The result receipt appears 1.3–2.4 s after the outcome so the consequence plays out first. Both delays are presentation-only and do not change odds, RNG order or settlement.
- **Ladder input.** Holding W/S while walking into range starts the climb automatically. Click-to-move lines up with the rungs before climbing, so the climb never starts with a visible snap.
- **Movement during repair.** Walking or clicking elsewhere while the console is open leaves the console, using the existing `leave` command.
- **Shop and upgrades** stay out of scope, as in the [high-level GDD](HIGH_LEVEL_GAME_DESIGN_DOCUMENT.md)'s first milestone. No new mechanics were added.

## Performance pass

The first redesign was heavy on Mac browsers. CPU time per frame was low (about 1.3 ms), but on a Retina display every frame drew a 2048×1536 display canvas and a 1953×1467 upscale buffer, filled a full-screen radial vignette, stacked dozens of additive glow gradients, and re-rendered React 30 times a second. The pass made these changes:

- **Canvas:** the world draws into a small canvas (649×487 at a 1024×768 window) that CSS scales up with pixelated rendering. The intermediate upscale buffer is gone. The overlay canvas is capped at 1.5× device pixels.
- **Frame rate:** rendering is capped at 30 fps, which matches the simulation, and the camera snaps instead of easing.
- **Visuals removed:** glows and halos, lamp light cones, vignette, screen flashes, screen shake, light flicker, ambient hull smoke, bus sparks and steam, nebulas, ash streaks, drifting rocks, lane buoys, the wreck tilt, and looping CSS animations (hull blink, pips, USE button pulse). Event particles are capped at 160.
- **Kept:** all gameplay feedback (prompts, markers, slot highlights, risk tags, heat gauge, signal rings, the beacon blink, the officer scan) and all sound.
- **React:** state is published immediately after discrete events and otherwise at most 10 times a second.

Measured in the dev build during a power fault: 29.5 world renders a second and 9 React updates a second. Typecheck, 32 tests and the build pass. Click-to-walk, the repair console and the gauge were rechecked in the browser after the change.

## Chunk 2: FTUE and gameplay depth

**Built.**

- **Guided first delivery.** Nine large lessons, each pausing the game:
  - movement and the ladder;
  - the cell;
  - the crate and shield bay;
  - the specimen;
  - the power surge;
  - the hull breach;
  - customs prep;
  - the search;
  - payday.

  One extra objective-only step asks you to re-rack the cell the surge knocked loose. Each lesson ends in a real objective with focus brackets and a "TRAINING n/10" HUD line. Lessons already demonstrated are skipped. There is skip and replay, completion is remembered in `localStorage`, and keyboard, mouse and touch all work.
- **Bio Specimen** (containment, pulses, latch interference, 90 CR, 50% rack odds).
- **Hull breach** with an ordered-rivet repair.
- **Seeded hazard director.** Next run and replay route options, and a route code on the ticket.
- **Feedback.** A HUD cargo status strip, distinct emergency colours (red electrical, cyan vacuum, magenta biological), new sound cues (impact, rivet, breach hiss, specimen chirps and pulse) and callouts that stack instead of overlapping.

**Design decisions and deviations.**

- **Tests.** The original tests assumed a surge at exactly 35 s and two cargo items, which this chunk deliberately changed. They now run on a pinned "classic" scenario (`src/tests/classic.ts`) and keep their original assertions. New suites cover the new rules.
- **Overlap gap.** Tightened from 6–9 s to 2–5 s after the fairness bot showed the wider gap almost never produced two simultaneous emergencies.
- **Training pressure.** The training run holds the clock instead of using the seeded schedule, so lessons cannot be cut short by a timed hazard and dormant cargo cannot spoil while the player reads. Each drill fires when its lesson closes.
- **Hull failure.** Hull death is now labelled "hull failure" so it is not confused with the breach hazard.

**Commands run.**

| Command | Result |
| --- | --- |
| `npm run typecheck` | Exit 0. Also clean with `--noUnusedLocals --noUnusedParameters`. |
| `npm run test` | Exit 0. 54 tests in 7 files passed. |
| `npm run build` | Exit 0. JS bundle 323 kB (104 kB gzip). |
| `npm run preview` (port 4179) | First-time training panel opened from E and Skip training returned to a normal contract, with no console errors. |

**Browser checks.** These ran in the dev build at 1024×768 and 390×844. The pane was hidden for most of it (about 1.5 fps), so waits used `runner.advance`; every action was a real click, key or button press.

- **Guided run, first panel to payday:**
  - climbed by clicking;
  - racked the cell;
  - shielded the crate;
  - contained the specimen;
  - surge: one miss, then a lock with E;
  - breach: one wrong arrow (−3 hull), then sealed with the arrow keys;
  - prep and search: bribe at the specimen's rack;
  - delivered at 160¢, then the payday panel docked beside the receipt;
  - R gave a new contract, shown as a returning player.
- **Training death path:** the run jumped straight to the payday lesson.
- **Unguided run on a random route:** the impact hit at about 22 s, then the loose specimen pulsed and blew the upper rack latch holding the cell.
- **Phones (390×844, touch emulation):** the lesson panel fits and shows touch instructions. The rivet touch pad replaced the walk controls during the patch and sealed the breach.

**Not verified.**

- No full real-time human playthrough of an unguided run with the pane visible.
- Sound was not listened to.
- No physical devices or Safari.
- The production preview check covered training start and skip only.

## Final command results (redesign)

Checked on macOS with Node 24.14.1.

| Command | Result |
| --- | --- |
| `npm run typecheck` | Exit 0, zero diagnostics. Also clean with `--noUnusedLocals --noUnusedParameters`. |
| `npm run test` | Exit 0. 32 tests in 4 files passed. That is the 20 original tests plus 12 new presentation tests. |
| `npm run build` | Exit 0. Static build is about 300 kB JS (97 kB gzip) plus local fonts. |
| `npm run preview -- --port 4179 --strictPort` | Served `dist/` and was played in the Claude desktop app's built-in Chromium browser pane. |

## Browser verification (redesign)

**Production preview, desktop 1280×800, real time at 61 fps:** one full run used real keys and mouse clicks.

1. Accept with E.
2. Walk with held A, grab with E, walk to the aft rack and stow with E.
3. Click the crate and click the shield bay. Autopilot crossed the ladder both ways.
4. The surge hit at 0:55. Opened the console and made repeated E lock attempts. Several misses happened while the ejected cell vented, then the repair landed.
5. Re-racked the cell by click and E.
6. In prep, both items showed `HIDDEN`.
7. Cleared all five checks with the on-screen buttons.
8. The settlement read 40 + 56 (cell at 80%) + 50 − 52 repairs = **94¢**. R restarted, and the console showed no errors.

**Development build, 1440×900:** these checks used real clicks and keys. The browser pane was hidden for part of the session, which throttles frames to about 1.5 fps, so long waits were covered with `runner.advance`. Covered:

- Click-to-grab and click-to-stow, the ladder crossing with cargo, the surge effects and repair lock with the E key, and venting.
- Prep risk tags (`HIDDEN` and `80% SEEN`).
- Scanning with a mouse click on Let them search, then E for the next checks, the B bribe and delivery (**123¢**).
- R restart.
- Hull death (**−60¢**, reserve warning) and arrest by an upper-deck sweep of the loose crate (**4¢**).

**Phones (Chromium viewport emulation):**

| Viewport | Checked |
| --- | --- |
| 390×844 portrait | Title, gameplay with touch controls, hold-to-walk, climb, drop and grab buttons, and the customs dialog |
| 375×667 portrait | Title, tap-to-move grab and stow, and the worst-case customs dialog: two items at one stop with four choices. Also surrender of one item, a refused second bribe, a delivered receipt (**25¢**) and an arrest receipt (**−53¢**, six rows, button visible). |
| 844×390 landscape | Title and gameplay with corner touch controls |

Automation taps arrive as mouse events, so touch mode and touch holds were driven with dispatched `pointerType: 'touch'` events.

Layout defects found and fixed during these checks:

- Touch bar overflow at 390 px
- Clipped receipt button on short screens
- Risk tags colliding with prompts
- Emergency marker hidden under its prompt
- Oversized banners on short screens
- Shield field drawn over the courier
- HUD wallet disagreeing with the receipt
- Dark box behind the wreck

### Not verified

- Sound was not listened to. The cues run without errors, but their mix and volume are unchecked.
- No physical phone or tablet was used, and Safari and Firefox were not tested.
- Reduced-motion behaviour was implemented but not exercised in the browser during the redesign.

## Earlier milestones (first slice)

| Milestone | Summary |
| --- | --- |
| M1 | Ship, HUD, contract, movement and ladder |
| M2 | Cargo handling, heat, shielding, the 90-second highway, surge, timed console and hull loss |
| M3 | Prep, location-based search, seeded detection, bribes, surrender, ledger and restart |
| M4 | Labels, room machinery, feedback, short-screen panels and focus |

The game-first redesign above replaced M4's presentation work.

## Handoff before the mixed-manifest redesign

- **Built:** one complete delivery, the Cinder Run, with a guided first-time version.
  - Three cargo types: heat, signal and bio.
  - Three slots: two racks and one shield bay.
  - Two seeded emergencies: a power surge with a timing lock, and a hull breach with a rivet sequence.
  - A five-stop customs search with inspect, bribe and surrender.
  - Three distinct failures (arrest, hull death, debt warning) and a ledger.
- **Design at that milestone:** side view, two decks, the whole playable ship on one screen, walking and ladders with no jumping, physically carried cargo, station minigames rather than hold-to-repair, a real-time highway countdown, timed prep then an interactive search, one delivery per day, and different consequences for different failures.
- **Core tension to design around:** two problems at once while the courier can be in only one place.
- **Campaign scope at the time:** five-day campaign and weekly syndicate quota, shop and upgrades between days, escalating director settings, music, and save.
- **Open questions worth ideating:**
  - What does the shop sell?
  - How do days escalate (new hazards, ship layouts, customs behaviour)?
  - What happens when the quota is missed?
  - How should cargo variety interact with slots and hazards?
- **Tuning knobs** live in `src/game/content.ts` (see [Mechanics](MECHANICS.md)).

## Limits

- No known blocking gameplay bugs from the checks above.
- Later days, shops, upgrades and an enforced weekly quota remain future design. There is no campaign save; refreshing starts a new route (training completion is the only thing remembered).
```

</details>

## Sprint record

The full action-sprint log, with every chunk's measurements, as it stood before standardization.

<details>
<summary>Action sprint tracker (docs/DEVELOPMENT_SPRINT.md)</summary>

```markdown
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
```

</details>

## Signal Run retired

Commit f0685e9 is the last version before Project Adam. It contains the top-down chase, its earlier side-scroller modules, the generated city and port assets and the original verification records. Those mechanics and their controls have been retired from the shipped game.
