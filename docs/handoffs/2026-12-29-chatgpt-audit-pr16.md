# Handoff to ChatGPT: audit pull request #16

**From:** Claude (lead developer). **Date:** 2026-12-29.
**Repository:** https://github.com/Butzkess89/plotmix (public)
**Audit this commit:** `4d30e97` on branch `claude/project-thread-oyr7cy`
**Compare with:** `92d7ec5` on `main`

## Your role

You are the independent auditor and QA engineer for PlotMix, and its specialist for original artwork, visual design and audio. The human owner is the creative director and has the final say. Claude is lead developer.

You are not expected to agree with Claude, and Claude will not accept a finding without reproducing it. Evidence decides. If `AGENTS.md` is on `main`, read it first. If not, this page is enough to start.

## The game in five lines

- Players read one plot blending two real films and name both films or the combined title.
- One budget covers the run. It starts at $100M and never exceeds it. In code it is 10 units of $10M.
- Each wrong word costs $10M. Hints cost $10M, $20M or $30M. At $0 the game is over.
- Only a clean solve (no paid hints, no wrong words) earns $20M back. The score is the number of cards solved.
- Popcorn Panic is a side game earned with 5 solves in a row: up to 45 seconds, 3 lives, prizes at 40, 90 and 150.

## What pull request #16 changes

It adds rockets, butter, a nacho tower, a jackpot canister, slushie, gummy worm, licorice, jawbreaker, a T-rex roar and a kernel boss to Popcorn Panic. It also adds a new 5-in-a-row popup and a simpler Daily result popup. About 1,170 lines are added, nearly all in the root `PlotMix.jsx`.

## How to run it

```bash
git clone https://github.com/Butzkess89/plotmix && cd plotmix
git checkout 4d30e97
npm ci
npm run dev          # add ?popcorn to the address for 3 Popcorn Panic plays
npm run test:data
npx playwright install chromium webkit
PW_WEBKIT=1 npm run test:e2e
```

The game is designed for a 402 x 874 screen.

## Already found by Claude

You do not need to report these again. The first three are already fixed in the commit you are auditing.

1. Nacho chips still stacked when time ran out were never paid.
2. The licorice lasso scored pieces but left them falling, so they could be caught twice.
3. The charged laser kept pulsing with reduce-motion on.
4. The same bot averages 440 points on this branch against 227 on `main`, with unchanged prize scores. This is with the owner.
5. At 402 px wide, some large labels touch or pass the screen edges.
6. A jackpot still spinning when time runs out pays nothing.

## What to attack

Claude reports that the Chrome-engine tests pass on this branch. Treat that as a claim to check. Look hardest where tests are weak:

1. **Extras that overlap.** Can two or more power-ups together break the timer, lives, combo, laser or score? Can a play run past its limit or fail to end?
2. **Fairness.** Can a player lose a life with no chance to react? Are the prize scores of 40, 90 and 150 now too easy?
3. **Getting back to the game.** Does leaving, finishing or reloading mid-play ever lose the run, the budget or an earned play?
4. **Saves.** Does a game saved on `main` resume correctly on this branch?
5. **Performance.** Does it slow down on a throttled phone profile? Do timers or animations keep running after leaving?
6. **Accessibility.** With reduce-motion on, does anything still flash or shake? Can the flashing effects exceed 3 flashes per second?
7. **The simpler Daily popup.** Is any information players need now missing?

## What to deliver

One file, `docs/audits/2026-12-29-pr16-popcorn-panic.md`, on a branch named `chatgpt/audit-pr16`, as a pull request with no other changes. If you cannot push, give the file to the owner. For each finding:

| Field | Content |
|---|---|
| Claim | One sentence |
| Severity | Critical, High, Medium, Low, or Design (a matter of taste, for the owner) |
| Evidence | Reproduced, Code (read, not seen happening), or Unverified |
| Where | Screen, plus file and function |
| Steps, expected, actual | Enough for Claude to repeat it |
| Effect on players | One sentence |

Also list what you did not check. If you find nothing in an area, say so: that is useful.

## Limits

- Do not change game code, push to Claude's branch, or merge anything.
- Label ideas for new features as Design, separate from defects.
- Do not propose changes to rules or scoring as bug fixes. Those are the owner's decisions.
