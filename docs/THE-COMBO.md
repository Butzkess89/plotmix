# The Combo: the theme of PlotMix (owner decision 2026-12-29)

It is 3:07 AM in the last video shop. An old TV with a tape slot has eaten the movies and burps up one
mixed tape. The player names the two movies to get them back. The TV has no face: **its screen is how it
talks, its slot is its mouth.**

## Look
- Photographed-miniature realism, stop-motion at about 12 pictures a second. No googly eyes, no cartoon 3D.
- Teal and magenta come from neon light in a dark shop, not from paint. No checkerboard.
- Type: VT323 for the machine, Permanent Marker for handwriting, Rubik Mono One for keys, Outfit for long copy.
- Humour is deadpan. The machine never hints at how close a guess was. Jokes name no real people or companies.

## Where things are
- `Combo.jsx`: the scene, screen, display, keys, receipt. `comboLines.js`: what it says.
- `public/combo/*.webp`: pre-rendered frames (under 0.5 MB together). Rebuild: `docs/lab/film/`
  (`python3 game.py all 1.5 30`, `game.py plate 2 64`, then `pack.py`; needs `pip install bpy`, paths at the top).
- `PlotMix.jsx` still owns rules, scoring, saves and wording. None of those changed.

## Round map
| Moment | What the machine does |
|---|---|
| New tape | Eats two movies, burps the mix. A tap skips it. Speed Run only burps, because the clock is running. |
| Wrong guess | Chews, refuses on screen. More film spills out with each miss. |
| One movie named | "OK. THAT'S ONE." |
| Hints | A strip of film pulled from its mouth; frames light up when paid for. |
| Solved | Spits out both movies, labelled, and prints a receipt. |
| Lost, skipped, timed out | Swallows them. |
| 30 seconds idle | "STILL THERE?" (replaces the usher) |

## Replaced on the play screen
Clapperboard, crowd, film burn, camera flashes, win and hint video clips, purple popups, the random card
changes. The curtains and the tomato stay.

## Still in the old look
Home, end screen, Popcorn Panic, onboarding, streak offer, badges, six holidays' decorations.
