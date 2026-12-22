# Skydrifters

You are Geo, who keeps a shop on a floating island and has flown four hops in his life. Travelers bring you somewhere they want to reach. You read the sky, draw the route, fill the bag, and wait to hear how it went.

One chapter, seven visits, Day 1 to Day 48. Nothing is timed.

## Play locally

Use Node 24 and npm from this folder.

```sh
npm ci
npm run dev
```

Open the address Vite prints in a landscape window. New players get a short introduction, which can be closed at any point and reopened from **How to play** or the **?** buttons.

1. **Listen.** The first thing a visitor asks for is the reason they came. The rest would be nice.
2. **Draw the route.** Turn the forecast ahead a day, then click a place or drag to it. Each click is where they will be that evening. The solid line is what wings can reach, the dashed line needs a wind rig, the dotted line needs a rig and a vortex cell. Dashed circles show how far something might have drifted by then.
3. **Pack.** The panel lists what the route asks for. Weight and money are both short.
4. **Read the post.** The review page shows the route you drew, the one they flew, and what went on the chart because of it. **Try again** turns back to the morning they left.

| Input | Controls |
| --- | --- |
| Mouse or touch | Click or drag to draw. ‹ › move a stop by a day, × removes it. |
| Keyboard | Tab and Enter reach everything. Esc goes back or closes a page. |

The book saves itself in this browser. Phones and tablets play full screen: the first button asks the browser for it and turns the game sideways where the device allows. Leaving full screen pauses the game. Where a page cannot fill the screen, as in Safari on some iPhones, the game explains how to add it to the Home Screen and also offers to play in the browser. Portrait shows a rotate prompt and keeps your place. After one online visit the game also works offline.

## Check and release

```sh
npm run typecheck
npm test
npm run build
npm run preview
node scripts/balance.mjs all        # every solution to every visit
```

The build is a static site with no backend or environment variables. It deploys from commits pushed to `main`.

## Documentation

[Handoff](HANDOFF.md) · [Design](docs/GAME_DESIGN.md) · [Rules](docs/MECHANICS.md) · [Architecture](docs/ARCHITECTURE.md) · [Visuals](docs/VISUAL_DIRECTION.md) · [Art sources](docs/ART_SOURCES.md) · [Audio](docs/AUDIO_LICENSES.md) · [Plan](docs/IMPLEMENTATION_PLAN.md) · [Status](docs/DEVELOPMENT_STATUS.md) · [Earlier games](docs/HISTORY.md)
