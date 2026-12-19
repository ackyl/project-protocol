# Project Protocol — Implementation plan

## Objective

Ship Signal Run as a top-down, landscape escape built around possessing moving machines. Prove that a short route across the city, rail yard and harbor supports fluent transfers, clear threats and fast replay.

## Milestones

| Step | Delivered |
| --- | --- |
| Highway experiment | A left-to-right chase with free steering and hops, replaced by the upward-scrolling design. |
| Signal Run | Two actions, five machine types, seeded traffic, three zones, helicopter, crash or escape outcomes and replay. |
| Motion | Fixed-step simulation with interpolated rendering at device resolution. Slow aiming and impact freezes removed. |
| Night art | City and port texture atlases, pixel vehicles, wet streets, rain and neon lighting. |
| Release | Signal Run is the public entry point. Portrait pauses it and shows a rotate prompt. A generated menu illustration sits beside Start and the controls. |

## Acceptance checks

- Typecheck, test and build before each release.
- Test transfers, actions, threats, recoveries and route completion in the deterministic simulation.
- Check the menu, route, pause and results on desktop and short and tall landscape touch screens.
- Check that rotating to portrait pauses play and returning to landscape resumes the same run.

## Next steps

Playtest route length, readability at speed and the difficulty of chained transfers on physical phones and controllers. Check Safari and Firefox, home-screen installation and audio through speakers.

## Earlier factory prototype

These completed milestones belong to the earlier side-scroller. See [History](HISTORY.md) for its reference docs.

| Chunk | Work | Status |
| --- | --- | --- |
| 01 | Landscape-first mobile play with rotation pause and safe thumb controls | ✅ |
| 02 | Faster opening chain and momentum carried through transfers | ✅ |
| 03 | Five security threats with chassis locks, ramming and hijacks | ✅ |
| 04 | 16 new encounters and three pursuit finales in 4 km routes | ✅ |
| 05 | Armed bodies, paybacks, slam, pulse, ramps and fuel tanks | ✅ |
| 06 | Fourteen mods in five families and nine sector contracts | ✅ |
| 07 | Staged finales, sector props and layered percussion | ✅ |
| 08 | Unfair encounters removed with the pilot model; Overclock made an earned peak | ✅ |
| 09a–09b | One-key replays, gamepad, daily routes, shared links; cached scenery tiles | ✅ |
| 10a–10b | Best-run ghosts; offline copy, smaller art, slower game speeds | ✅ |
| 11 | Easier first sector and rebalanced mods | ✅ |
| 12 | Fourteen feats | ✅ |
| 13 | Room to react in three security encounters | ✅ |
| 14 | Browser-specific drawing paths removed | ✅ |
| 15 | Three new first-sector encounters | ✅ |
