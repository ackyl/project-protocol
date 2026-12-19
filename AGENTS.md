# Project Protocol — Agent instructions

## Sources of truth

- Read the [README](README.md) for setup, controls, and local commands.
- Use [Game design](docs/GAME_DESIGN.md) for approved intent and [Mechanics](docs/MECHANICS.md) for implemented rules. Check source and tests when a doc conflicts with current behavior.
- Consult [Visual direction](docs/VISUAL_DIRECTION.md), [Architecture](docs/ARCHITECTURE.md), [Implementation plan](docs/IMPLEMENTATION_PLAN.md), and [Development status](docs/DEVELOPMENT_STATUS.md) before implementation.
- Use [History](docs/HISTORY.md) for previous briefs and milestones. Follow the assigned task and the latest approved design decisions.

## Working principles

- Inspect the implementation before changing it. Preserve working systems and record design deviations.
- Keep game rules and state transitions in `src/game/`. Keep React and browser input in the presentation or application layer. Validate commands in the game layer and preserve state on invalid commands.
- Run the playable game after significant milestones and resolve critical defects before advancing.

## Project constraints

- React, TypeScript, Vite, Vitest, and Canvas 2D. Keep the browser build self-contained and avoid a backend, auth, router, multiplayer, extra state libraries, and heavy physics dependencies.
- Keep the one-delivery scope, authoritative cargo locations, and deterministic gameplay. Centralize balancing values and typed content. The campaign remains future work.

## Documentation upkeep

- Update [Mechanics](docs/MECHANICS.md) from the source when rules or tuning change. Update [Game design](docs/GAME_DESIGN.md), [Visual direction](docs/VISUAL_DIRECTION.md), and [Architecture](docs/ARCHITECTURE.md) when their subject changes.
- Record implemented work, deviations, known issues, and actual checks in [Development status](docs/DEVELOPMENT_STATUS.md). Fix documentation made inaccurate by the change in the same task.

## Verification

Run `npm run typecheck`, `npm run test`, and `npm run build` for gameplay or implementation changes. Inspect the local production build with `npm run preview`. Record any browser checks that could not be performed.

## Definition of done

A player can start a delivery, cross both decks, handle dangerous cargo, respond to live emergencies, prepare for and interact with customs, then see the financial result and restart. Cover critical transitions with automated tests. Check keyboard, mouse, and touch at narrow portrait, short phone, and desktop sizes.

## Deployment

Deploy only from commits pushed to `main` through the project's configured Git-based deployment pipeline. Never deploy directly to Vercel from a local checkout, temporary directory, CLI, API, or dashboard.
