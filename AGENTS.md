# Skydrifters (Project Protocol): agent instructions

## Sources of truth

- Read the [README](README.md) for setup, controls, and local commands, and the [Handoff](HANDOFF.md) before changing gameplay.
- Use [Game design](docs/GAME_DESIGN.md) for approved intent and [Mechanics](docs/MECHANICS.md) for implemented rules. Check source and tests when a doc conflicts with current behavior.
- Consult [Visual direction](docs/VISUAL_DIRECTION.md), [Architecture](docs/ARCHITECTURE.md), [Implementation plan](docs/IMPLEMENTATION_PLAN.md), and [Development status](docs/DEVELOPMENT_STATUS.md) before implementation.
- Use [History](docs/HISTORY.md) for previous briefs and milestones. Follow the assigned task and the latest approved design decisions.

## Working principles

- Inspect the implementation before changing it. Preserve working systems and record design deviations.
- Keep planning at the centre of the game. The player never flies. Nothing is timed.
- Preserve the Phase 01 artwork, palette and shop composition. Do not replace paintings with drawn placeholders.
- Keep rules in `src/game/` as pure functions of the calendar and the plan. Keep browser input, drawing, storage and audio outside them. Validate commands in the reducer and return the same state for an invalid one.
- Use `travel()` for both previews and outcomes. Never write a second version of a rule.
- Every visit needs at least three working paths using only what is certain to be known by then. The balance tests check this.
- Run the playable game after significant milestones and resolve critical defects before advancing.

## Project constraints

- React, TypeScript, Vite, Vitest, and Canvas 2D. Keep the browser build static and self-contained, with no backend.
- Keep gameplay landscape-only. In portrait, show a rotate prompt and keep the current page until landscape returns. Touch devices play full screen where the browser allows it, and nobody is locked out where it does not.
- Preserve the offline copy. Bundle runtime assets locally and record their sources.
- Keep the `skydrifters.` storage keys and the `body-hop-` cache prefix. Raise the save version when a rule change would rewrite someone's past journeys.

## Documentation upkeep

- Update [Mechanics](docs/MECHANICS.md) from the source when rules or tuning change. Update [Game design](docs/GAME_DESIGN.md), [Visual direction](docs/VISUAL_DIRECTION.md), and [Architecture](docs/ARCHITECTURE.md) when their subject changes.
- Record implemented work, measurements, deviations, known issues, and actual checks in [Development status](docs/DEVELOPMENT_STATUS.md). Fix documentation made inaccurate by the change in the same task.

## Verification

Run `npm run typecheck`, `npm run test`, and `npm run build` for gameplay or implementation changes. Run `node scripts/balance.mjs all` after tuning. Inspect the local production build with `npm run preview`. Check desktop and short and tall landscape touch layouts. Record any browser checks that could not be performed.

## Definition of done

A player can go from the title to the ending with good plans and with careless ones, understand from the letters and the review page why each trip went as it did, and pick up a saved page. Check mouse, touch and keyboard for affected changes.

## Deployment

At each completed task or checkpoint, commit the task changes and push to `origin/main`, then verify the remote commit. `main` is the only branch. Deploy only from commits pushed to `main` through the project's configured Git-based deployment pipeline. Never deploy directly to Vercel from a local checkout, temporary directory, CLI, API, or dashboard.
