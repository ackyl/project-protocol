# Status: Phase 02, 22 December 2026

One complete chapter of seven visits. Works in current Chromium.

## Checked

- Typecheck, 48 tests in 13 files, and the production build.
- **Two full chapters on the production build,** played with real clicks. One used good plans and got every wish on all six journeys. The other used careless routes and nearly empty bags, and got five partial trips and one lost traveler. Both reached the ending without a console error. A reload in the middle of a review kept the page in both.
- Drawing by click, drag, touch and keyboard. Moving a stop, removing one, undo, and Try again.
- Damaged and outdated saves fall back to a new book.
- 667 × 375, 844 × 390, 1024 × 768, 1280 × 720, 1366 × 768, 1920 × 1080 and 2560 × 1080. Rotating to portrait and back kept the route.
- Reloading offline, with every image present.
- The introduction: opens once, closes by button, × and Esc, and reopens on the right page.
- Full screen in emulated touch devices: one tap from landscape, the upright start, leaving and returning mid-page, and a browser that refuses.

## Not checked

Safari on an iPhone (the simulator would not start), Firefox, a physical phone, a screen reader, and the sound by ear. Nobody has yet played it without knowing the answers, so difficulty is measured by a solver, not by people.

## Balance

`node scripts/balance.mjs all` tries every route of up to four hops with a sensible bag. These figures assume that nothing optional has been discovered. With the habits of Kitefin, Briar, the storms and the wind known, the last visit goes from 5 paths to 40.

| Visit | Paths that work | Paths with every wish | Plans that looked right and slipped |
| --- | --- | --- | --- |
| The last note | 12 | 5 | 6 of 204 |
| The pear tree | 12 | 11 | 142 of 523 |
| A proper fall | 6 | 2 | 82 of 128 |
| The dark lamp | 17 | 1 | 0 of 115 |
| Three different beds | 4 | 4 | 13 of 66 |
| Something glitters | 7 | 3 | 9 of 24 |
| The rig under the stairs | 5 | 1 | 5 of 51 |

## Problems found while playing, and fixed

| Problem | Fix |
| --- | --- |
| Long routes covered the Pack supplies button, which blocked progress | The stop list scrolls inside its panel and follows the newest stop |
| Luna's two visits had no solution on their first dates | Moved visits, budgets and capacities, then added a test for solutions |
| Skipping oxygen cost nothing visible | Strain is shown as pips, and a perfect result allows only 1 |
| A traveler who never left was credited with avoiding storms | The wish needs an actual journey |
| Neutral lines in the travel log were pale and cut off | They shared a class name with text buttons |
| A trip stuck at home ended without a word | It has a closing line |
| Mist hid the lamp's label, and the lamp hid "Thin air" | Both moved |
| The meaning of the reach lines was not explained | Added a key to the chart |

## Known limits

- **The wind rig is the strongest supply.** It is in most answers and in every answer to Something glitters. Its weight, price and wear are the only brakes.
- One bag (rig, latch, ration, water) can fully satisfy three of the seven visits, on the right routes. None of the five all-round bags tested suits four.
- No visit depends on the spyglass or the flare.
- Some sprites are reused. See [Art sources](ART_SOURCES.md).
