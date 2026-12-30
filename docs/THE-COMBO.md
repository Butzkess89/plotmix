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

## The rule (owner, 2026-12-30)
**It must feel like a real shop and a real television in 1991.** No cartoon or 3D-film characters, no creatures,
no hands unless they are truly photorealistic. Stop-motion movement of real objects is welcome. If something
can't be made believable, leave it out.

## Round map
| Moment | What happens |
|---|---|
| Start | The set switches on. (Won curtains now open on the end screen only.) |
| First tape | It eats two movies and burps the mix. A tap skips it. |
| Between tapes | Never one of the last three: a meal, countdown leader, colour bars, test card, Channel 37 ident, shopping channel, weather, rewind, or the set cutting out. Speed Run only burps. |
| Commercial | The owner's dinosaur toy ad, once per Standard game after tape 2, 3 or 4. A tap or typing skips it. |
| Static, once per game | Somebody unseen thumps the set and it rocks. Tapping the TV does it sooner. Never while typing, in Speed Run, or with reduced motion. |
| Wrong guess | Chews and refuses. The third time, a studio audience boos. |
| Solved | Spits out both movies and prints a receipt. Flawless adds a brass trophy: "1st PLACE OF 1". |
| Lost | Swallows them. |

## Adding a clip
Put footage through `docs/lab/film/tape.py` (480x360, 20 fps, VHS wear) into `public/tv/NAME.mp4`, its sound
through `tvsound.py` into `NAME.m4a`, then add one line to `SHOWS` and `POOL` in `ComboShows.jsx`.

## Rights (checked 2026-12-30; not legal advice)
- No troll dolls (US copyright restored; brand owned by DreamWorks). No Indian-head card.
- Colour bars, leaders and "please stand by" are generic; ours are drawn from scratch.
- "DINOMIGHT" has been a registered trademark before. The ones found are dead: a computer-game
  filing abandoned 1998, a registration cancelled 2005, a toy filing abandoned 2023. Only a quick search was done;
  someone may still use the name unregistered. Get it checked before release, or change it.

## Still in the old look
Home, end screen, Popcorn Panic, onboarding, streak offer.
