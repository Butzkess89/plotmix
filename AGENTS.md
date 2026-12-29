# Working rules for PlotMix

These rules apply to every AI working on this repository. The repository is the single source of truth. If a chat, a handoff or a memory disagrees with it, the repository wins.

## Who does what

| Role | Who | Responsible for |
|---|---|---|
| Creative director and owner | The human owner | Gameplay, wording, looks and priorities. Final decision on everything |
| Lead developer and architect | Claude | Implementation, architecture, integration, tests, these documents |
| Auditor and creative specialist | ChatGPT | Independent audits, QA, adversarial review, original artwork, visual design, audio, alternative gameplay concepts |

Neither AI is presumed correct. Order of authority: the owner's decisions, then reproducible evidence and tests, then either AI's opinion.

## Start of every session

1. Run `git fetch`, then read `docs/STATUS.md` and the newest rows of `docs/DECISIONS.md`.
2. Compare the commit named in `docs/STATUS.md` with `git log -1 origin/main`. If they differ, trust the code and correct the document.
3. Check open pull requests and the "In progress" table before touching any file.

## Making changes

- **One task, one branch, one pull request.** Name branches `claude/<topic>` or `chatgpt/<topic>`. Never push to the other AI's branch or directly to `main`.
- **Claim the work first.** Nearly all code is in one file, `PlotMix.jsx`, so two code branches at once will usually conflict. Only one open branch should be changing a given area of that file. List it in `docs/STATUS.md` or in a draft pull request before starting.
- **Art and audio come as files, not as code edits.** ChatGPT adds the assets and a handoff on its own branch. Claude wires them into the game. Record the origin and licence of every asset.
- **Ask the owner before changing** rules, scoring, wording, layout or looks, before any refactor, and before adding or removing cards.
- **Merging to `main` releases to players.** The owner approves it after trying the preview.

## When a feature is done

Write the acceptance criteria in the pull request before building. Each must be something that can be checked: "the bonus never lifts the budget above $100M", not "the bonus works well". A feature is complete only when:

1. Every criterion is ticked, with the test or screenshot that proves it.
2. A bug fix has a test that failed before the fix and passes after it.
3. `npm run test:data`, `npm run build` and the full browser suite pass in the Chrome and Safari engines on GitHub.
4. Visual work was checked on a real render at 402 x 874, and with reduce-motion on.
5. `docs/STATUS.md` is updated, plus `docs/DECISIONS.md` and `docs/TESTING.md` if rules or tests changed.
6. The owner has tried the preview and approved it.

Say what was not tested. Never report a check as passed unless it was run on that commit.

## Audits

See [docs/audits/README.md](docs/audits/README.md). In short: the auditor supplies evidence, the lead reproduces each finding independently and gives a verdict on each one, and disagreements are settled by a test or by the owner.

## Traps in this code

- Edit the root `PlotMix.jsx`. `src/PlotMix.jsx` only re-exports it.
- Adding or removing cards reshuffles every future Daily.
- Changing `APP_STORAGE_VERSION` wipes every player's saves and Daily history.
- Never change a game rule to make a test pass.
- New animations must respect the reduce-motion setting.
- Jokes must not name real critics, people or companies. A test checks this.
- One budget unit in code is shown to players as $10M. `reward`, `points` and `budget` in code and tests mean these units.

## Working with the owner

The owner is not a coder. Use plain words, say what they will see change, and keep it short. Match supplied art and layouts exactly. Offer choices with a recommendation, one decision at a time.
