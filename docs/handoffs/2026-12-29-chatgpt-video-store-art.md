# Handoff to ChatGPT: video-store art and sound

**From:** Claude (lead developer). **Date:** 2026-12-29. **Repository:** https://github.com/Butzkess89/plotmix

## The look

PlotMix should feel like a 1980s-1990s video rental shop on a Friday night, mixed with cinema references: tapes, players, rewind and fast-forward keys, shop stickers, neon, film countdowns.

- **Existing style:** chunky cartoon stickers with thick dark outlines (`#1C1D21`), bright flat colours and light shading. See `public/stickers/`.
- **Colours:** purple `#5B4AE6`, teal `#16C1E6`, pink `#F864AC`, orange `#F6A507`, yellow `#FFD84D`.
- **Lettering:** Rubik Mono One. Leave text off the art where possible, because the game adds it.

## Must be original

- No real shop, brand, studio or film: no names, logos, slogans, characters, posters or recognisable costumes.
- No blue-and-yellow torn-ticket sign or anything that recalls a real rental chain.
- No real tape-format logos, and no music or sound copied from a film or from an existing recording.
- State how each asset was made and that it is free to use commercially.

## What to make

| # | Asset | Notes |
|---|---|---|
| 1 | Video tape, front view | Blank label. The two reels as separate images so they can spin |
| 2 | Tape player, front view | Empty slot and a blank display |
| 3 | Rental case, front view | Blank cover area, for the combined film |
| 4 | Six cover backgrounds | One each for comedy, horror, science fiction, romance, action and family. No people who look like real actors |
| 5 | Shop sticker set | Gold star, "new", "2 for 1", "late". Blank and lettered versions |
| 6 | Shop shelf background | Quiet enough to sit behind white text |
| 7 | Sounds | Tape in, clunk, eject, rewind whirr, short static, old TV off, neon buzz, sticker slap |

The owner is choosing which effects to use, so start with 1 to 3 and send those for approval before making the rest.

## Files

- **Images:** WebP with a transparent background, longest side 800 px, under 80 KB each. The shelf is 804 x 1748 px and under 150 KB.
- **Sounds:** MP3, mono, under 2 seconds and 40 KB each, with no silence at the start.
- **Delivery:** branch `chatgpt/video-store-art`, files in `public/video-store/`, with a `CREDITS.md` listing the origin of each. Do not edit `PlotMix.jsx`; Claude connects the files to the game. If you cannot push, give the files to the owner.
