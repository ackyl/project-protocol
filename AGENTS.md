# BODY//HOP

Read README.md and the design, mechanics, architecture and status notes under docs before making gameplay changes. Keep possession and momentum at the center of the game.

- Maintain a deterministic 60 Hz simulation in src/game. Keep browser input, drawing, storage and audio outside the rules.
- Make new encounter patterns solvable with the base roster. Exercise them with the seeded run driver and in a browser.
- Preserve the two-action controls, discrete pixel grid, fast replay and static Vite build. Bundle runtime assets locally and record music licences.
- Verify changes with npm run typecheck, npm run test, npm run build and npm run preview. Check desktop and short and tall touch layouts. Document actual results and limitations in docs/DEVELOPMENT_STATUS.md.
- At each completed task or checkpoint in this repository, commit the task changes and push to origin/master. Verify the remote commit after the push.
