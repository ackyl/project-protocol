# Project Protocol — Agent instructions

## Sources of truth

- Read the [README](README.md) for setup, controls, and local commands.
- Use [Game design](docs/GAME_DESIGN.md) for approved intent and [Mechanics](docs/MECHANICS.md) for implemented rules. Check source and tests when a doc conflicts with current behavior.
- Consult [Visual direction](docs/VISUAL_DIRECTION.md), [Architecture](docs/ARCHITECTURE.md), [Implementation plan](docs/IMPLEMENTATION_PLAN.md), and [Development status](docs/DEVELOPMENT_STATUS.md) before implementation.
- Use [History](docs/HISTORY.md) for previous briefs and milestones. Follow the assigned task and the latest approved design decisions.

## Working principles

- Inspect the implementation before changing it. Preserve working systems and record design deviations.
- Keep possession and momentum at the centre of the game.
- Keep game rules and state transitions in `src/game/` as a deterministic 60 Hz simulation. Keep browser input, drawing, storage and audio outside the rules. Validate commands in the game layer and preserve state on invalid commands.
- Make new encounter patterns solvable with the base roster. Exercise them with the seeded run driver, the pilot model and in a browser.
- Run the playable game after significant milestones and resolve critical defects before advancing.

## Project constraints

- React, TypeScript, Vite, Vitest, and Canvas 2D. Keep the browser build static and self-contained, with no backend.
- Keep gameplay landscape-only. In portrait, show a rotate prompt and pause the current run until landscape returns.
- Preserve the two-action controls, the discrete pixel grid, fast replay and the offline copy. Bundle runtime assets locally and record music licences.
- Keep the `body-hop` storage keys, cache prefix and daily-route seed unless a change deliberately resets player records.

## Documentation upkeep

- Update [Mechanics](docs/MECHANICS.md) from the source when rules or tuning change. Update [Game design](docs/GAME_DESIGN.md), [Visual direction](docs/VISUAL_DIRECTION.md), and [Architecture](docs/ARCHITECTURE.md) when their subject changes.
- Record implemented work, measurements, deviations, known issues, and actual checks in [Development status](docs/DEVELOPMENT_STATUS.md). Fix documentation made inaccurate by the change in the same task.

## Verification

Run `npm run typecheck`, `npm run test`, and `npm run build` for gameplay or implementation changes. Inspect the local production build with `npm run preview`. Check desktop and short and tall landscape touch layouts. Record any browser checks that could not be performed.

## Definition of done

A player can start a run, chain possessions through all three sectors and their finales, pick mods and contracts at each exit, and reach an escape or a wreck with results and a replay. Check keyboard, touch and gamepad input for affected changes.

## Deployment

At each completed task or checkpoint, commit the task changes and push to `origin/main`, then verify the remote commit. `main` is the only branch. Deploy only from commits pushed to `main` through the project's configured Git-based deployment pipeline. Never deploy directly to Vercel from a local checkout, temporary directory, CLI, API, or dashboard.
