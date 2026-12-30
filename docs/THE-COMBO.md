# The Night Shift: the story and look of PlotMix (owner decisions 2026-12-29 and 2026-12-30)

**You are the new clerk in a video shop in 1991, alone on your first night. The TV on the counter eats the tapes
and only gives back what you can name. Damage and hints come out of your $100 pay. Doors open at 8.** On a perfect
shift you learn that Management, who leaves the grumpy notes, is the TV.

Three rules decide whether something belongs: it is an object in the shop or something on the TV; nobody ever says
the shop is haunted, things have just moved; every joke pays off somewhere else. The full list of old elements and
what each becomes is in the owner's document "PlotMix: The Night Shift, everything in its place".

The money is the old budget under a new name: 1 unit = $10, start and cap $100, clean solve +$20 tip, older film
+$10, hints -$10/-$20/-$30, wrong word -$10, $0 = fired. **No rule, score or save format changed.**

## Stages
1. One full shift: **built** (this branch). 2. Popcorn Panic as your break at the snack counter: next. Decided: the
slushie freezes everything for 3 s, bucket included; chewing gum is a new bad piece that drags the bucket.
3. Menu as the shop counter, onboarding as a staff training tape. 4. Drop box, time card, Friday rush, last clerk's
notes, and more "as seen on TV" prizes: whatever a commercial sells can be won and lives on your counter.

It is 3:07 AM in the last video shop. An old TV with a tape slot has eaten the movies and burps up one
mixed tape. The player names the two movies to get them back. The TV has no face: **its screen is how it
talks, its slot is its mouth.**

## Look
- Photographed-miniature realism, stop-motion at about 12 pictures a second. No googly eyes, no cartoon 3D.
- Teal and magenta come from neon light in a dark shop, not from paint. No checkerboard.
- Type: VT323 for the machine, Permanent Marker for handwriting, Rubik Mono One for keys, Outfit for long copy.
- Humour is deadpan. The machine never hints at how close a guess was. Jokes name no real people or companies.

## Where things are
- `Combo.jsx`: the shot, the screen, the moves, the thump, the deck.
- `NightShift.jsx`: time card, shop clock, plastic dinosaurs, result screen, shelving, back of the box, pay slip.
  `nightLines.js`: result jokes and Management's reviews.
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
| Start | You punch in at 3:07 AM, then the set switches on. The clock moves about half an hour a tape; light warms from tape 6. |
| First tape | It eats two movies and burps the mix. A tap skips it. |
| Between tapes | Never one of the last three: a meal, countdown leader, colour bars, test card, Channel 37 ident, shopping channel, weather, rewind, or the set cutting out. Speed Run only burps. |
| Commercial | The owner's dinosaur toy ad, once per Standard game after tape 2, 3 or 4. A tap or typing skips it. **When it ends, the green dinosaur is on the counter, for good.** |
| Dinosaurs | Cut from the owner's commercial (`toys.py`). Never seen moving, only found elsewhere: after static and every second tape. The horned one is "sold separately": a perfect shift wins him, and then they fight during static. Saved in `plotmix_toys`. |
| Static, once per game | Somebody unseen thumps the set and it rocks. Tapping the TV does it sooner. Never while typing, in Speed Run, or with reduced motion. |
| Wrong guess | Chews and refuses. The third time, a studio audience boos. |
| Solved | Spits out both movies. The result is on the TV and the deck keys become "back of the box" and "next tape". Touch the older box to shelve them. Flawless adds the trophy: "EMPLOYEE OF THE MINUTE". |
| $0 | Swallows them, plays "SO YOU'VE BEEN FIRED", then a final pay slip in the dark. |
| End | 8:00 AM, sun through the blinds, a pay slip prints from the slot. Perfect: the VCR clock is finally set. |
| Prizes | Curtain colours are now neon colours (same saved ids). |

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
Home, onboarding, Popcorn Panic itself.
