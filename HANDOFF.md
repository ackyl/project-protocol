# Handoff: Skydrifters, end of Phase 02

Phase 01 (Astra) made the look: shop, chart, portraits, item art, type and palette, plus a one-visit demo. It stopped before writing a handoff. Phase 02 kept all of that and built the game underneath it.

**State:** one complete chapter, playable from the title to the ending. Seven visits, ten places, three Titan behaviours, twelve supplies, one save. What was checked, and what was not, is in [Development status](docs/DEVELOPMENT_STATUS.md).

## Five things to know

1. **There is one set of rules and two skies.** `travel()` walks a plan through a `Sky`. On `forecast` it is the preview. On `truth` it is what happened. Never write a second version of a rule for the interface.
2. **A save is only the plans.** Discoveries, letters, keepsakes and grades are worked out again by replaying them. Changing a rule can therefore change the past in an existing save. Raise the save version when that matters.
3. **A forecast is wrong by a fixed amount and never lies.** The real position is always inside the drawn ring. Reports shrink the ring.
4. **All tuning is in `src/game/config.ts`,** except supplies (`kit.ts`), people (`people.ts`) and budgets that change per visit (`visitors.ts`).
5. **After any tuning change run `npm test` and `node scripts/balance.mjs all`.** A small change to a Titan's path can quietly make a visit impossible.

## Adding a visit

Add an entry to `visitors` in `src/game/visitors.ts`: a start day at least a week after the last, a traveler, three wishes (the first is the reason they came), talk, a line at the door, and `tell` for each grade. Add its id to `VisitId` and to a `src/tests/balance-*.test.ts` file. Then use the balance script to find a start day with at least three working paths.

## Good next steps

- Watch someone new play the first two visits without help. That is the biggest unknown.
- Listen to it on speakers and headphones. Sounds were only checked for errors.
- Paint the art listed under Reused art in [Art sources](docs/ART_SOURCES.md).
- Consider a second reason to carry the spyglass and flare. They are useful, but no visit depends on either.
