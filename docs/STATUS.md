# Status

**Last checked:** 2026-12-29, against `main` at `92d7ec5` (7 November 2026).
Update this page in the same pull request as the work it describes. Finished rows are deleted; git keeps the history.

## Verified on `main` at `92d7ec5`

| Check | Result |
|---|---|
| Card data | Pass, 94 cards |
| Build | Pass. The JavaScript is 1.06 MB (300 KB compressed) |
| Browser tests, Chrome engine | Pass, 166 of 166 |
| Browser tests, Safari engine | Not run in this check |
| Real phone | Not tested |
| Version live on Vercel | Not confirmed |

## In progress

| Work | Branch | Changing | Has it | State |
|---|---|---|---|---|
| Popcorn Panic upgrade (PR #16) | `claude/project-thread-oyr7cy` @ `f76b20f` | `PlotMix.jsx`: arcade, streak popup, Daily result popup | Claude | Built. Merges into `main` without conflicts. Three bugs found in review are fixed. All 186 tests pass in the Chrome engine. Waiting for the independent audit, the Safari-engine result, and the owner's phone test |
| Hints, bonus value, New Year decorations (PR #18) | `claude/polish-hints-bonus-decor` | `PlotMix.jsx`: whispers, result popup, decorations | Claude | Open. Merge after #16 |
| 3D effects | Effects lab, source in `docs/lab/` | Nothing in the game yet | Claude | Owner is choosing. The 3D library is about 670 KB, so it must load only when needed |
| End screen and security (PR #12) | `ccr-d78f0a05-h6sgay` @ `e75c197` | `PlotMix.jsx`: end screen; `vercel.json`; confetti player | Claude | Do not merge. Conflicts with `main`, and was built before the budget system. To be rebuilt after #16 |
| Audit of PR #16 | `chatgpt/audit-pr16` | `docs/audits/` only | ChatGPT | Assigned, see `docs/handoffs/2026-12-29-chatgpt-audit-pr16.md` |

## Next, in proposed order

The owner sets the order. The video-store effects (see `docs/DECISIONS.md`, 2026-12-29) follow the release of PR #16.

1. **Release PR #16** once its acceptance criteria below are met.
2. **Security headers** and the eval-free confetti player, taken from PR #12 onto a fresh branch.
3. **End screen** from PR #12, rebuilt for the budget system.
4. **Sounds.** 19 moments to choose. Needs the owner's picks from the Sound Booth page. No sound files are in the repository yet.
5. **Rules in their own file** (matching, scoring, decks) with fast tests. A refactor, so it needs the owner's approval. It would also reduce conflicts between branches.

## Acceptance criteria for PR #16

- [ ] The full browser suite passes in the Chrome and Safari engines on GitHub, on the exact commit to be merged.
- [ ] Every audit finding has a verdict, and no accepted Critical or High finding is open.
- [x] A saved Standard game made on `main` resumes on this version with the same card, budget and guesses. (Checked by hand 2026-12-29 in the Chrome engine)
- [x] With reduce-motion on, the new effects do not flash or shake, and a play can still be finished. (Two full bot plays; test `nothing on the bucket pulses when the phone asks for less motion`)
- [x] A play ends within its time limit whichever extras appear, and returns to the correct next card. (Ten full bot plays ended by 45 seconds; test `playing from the offer starts the game at once and returns to the next card`)
- [ ] The owner has played it on a real phone and approved the look, sound and difficulty.

## Known issues

| ID | Issue | Severity | Evidence | State |
|---|---|---|---|---|
| K1 | No security headers; `lottie-web` uses `eval` | Low | Build warning; no `vercel.json` on `main` | Fix exists in PR #12, see Next, item 2 |
| K2 | Development tools have security advisories (Vite, esbuild). The live site is not affected | Low | October audit, S2 | Needs a Vite upgrade |
| K3 | Leftover `maxGuesses: 6` in `GAME_MODES`, still used to choose the result popup's joke, although the guess limit was removed on 2026-11-04 | Low | Code | Not started |
| K4 | The scoring comment above `BASE_REWARD` describes the old points per card | Low | Code | Not started |
| K5 | Two production sites exist: `plotmix-app` (main) and `plotmix` | Low | October audit, D3 | Owner action in Vercel |
| K7 | Popcorn Panic upgrade: the same test bot averages 440 points, against 227 on `main` (5 plays each), while the prizes stay at 40, 90 and 150 | Design | Reproduced | Owner decision: raise the prize scores or keep them |
| K8 | Popcorn Panic upgrade at 402 px wide: the "Nacho tower!" callout touches both screen edges, the "Tap it to zap it!" label is cut off near the sides, and the trailer's second line can overlap its frame | Low | Reproduced (screenshots) | Not started |
| K9 | Popcorn Panic upgrade: a jackpot still spinning when time runs out pays nothing (it spins for 1.7 seconds) | Low | Code | Not started |
| K6 | Only 5 of the source films are from the 2020s | Design | October audit, C3 | Adding cards reshuffles future Dailies; plan one batch |

## Architecture in brief

- React 18 and Vite 5, one page, no server. Hosted on Vercel, which deploys from GitHub.
- Cards, rules, sounds and screens are all in the root `PlotMix.jsx` (7,358 lines).
- Player data is only in the browser's `localStorage`, under keys starting `plotmix_`.
- Runtime dependencies: `react`, `react-dom`, `lottie-web`. Images and animations are in `public/`. Fonts are self-hosted.
