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
- `Combo.jsx`: the shot, the screen, the moves, the slap, the deck, the receipt.
- `ComboShows.jsx`: what plays between tapes. `comboLines.js`: everything it says.
- `public/combo/*.webp`: pre-rendered frames. Rebuild with `docs/lab/film/` (`game2.py` then `pack2.py`; needs
  `pip install bpy`, paths at the top). **Use the mockup's camera and lights. Do not flatten them.**
- Controls belong to the photograph: the deck and the letter tiles are rendered. Don't put web buttons over the shot.
- `PlotMix.jsx` still owns rules, scoring, saves and wording. None of those changed.

## Round map
| Moment | What the machine does |
|---|---|
| First tape | Eats two movies, burps the mix. A tap skips it. |
| Between tapes | One of eight, never one of the last three: countdown leader, colour bars, goose test card, channel surfing, rewind, switching itself off, rolling picture, or a meal. Speed Run only burps, because the clock is running. |
| Wrong guess | Chews, refuses. More film spills out with each miss. |
| One movie named | "OK. THAT'S ONE." |
| Static, once per game | The picture goes to snow; a gloved arm slaps the set. Tapping the TV slaps it sooner. Never while typing, in Speed Run, or with reduced motion. |
| Tapped | Complains in its top corner. Left alone, it mutters there. Never over the plot. |
| Solved | Spits out both movies, labelled, and prints a receipt. |
| Flawless (first guess, no hints) | Also hands over the shop's one prize. |
| Lost | Swallows them. The arm gives a thumbs-down. |

## Rights (checked 2026-12-30; not legal advice)
- **No troll dolls.** Their US copyright was restored (Troll Co. v. Uneeda, 2d Cir. 2007) and DreamWorks bought the
  brand. Our prize is an original: purple, one eye, one tooth, green tape for hair, a "NOT BAD" medal.
- Colour bars, countdown leaders and "please stand by" are generic. Ours are drawn from scratch.
- **Not the Indian-head card.** It is described as public domain in the US, but that isn't certain everywhere, and
  the portrait is a poor fit. Ours has a goose.

## Still in the old look
Home, end screen, Popcorn Panic, onboarding, streak offer, badges.
