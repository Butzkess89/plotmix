# Audits

## Submitting one

1. Copy `TEMPLATE.md` to `docs/audits/YYYY-MM-DD-<topic>.md` on a branch, and open a pull request containing only that file. A GitHub issue with the same content is also fine.
2. Name the exact commit audited. Audits don't change game code.
3. Every finding needs evidence. State what you ran or saw, or label it as read in the code only.

## Severity

| Level | Meaning |
|---|---|
| Critical | Normal players lose progress, get wrong results or cannot play |
| High | A main feature is broken or unfair for many players |
| Medium | A noticeable fault with a limited effect, or a real risk for future changes |
| Low | Cosmetic or rare |
| Design | A matter of taste or game rules, not a defect. Goes to the owner |

## Evidence

| Label | Meaning |
|---|---|
| Reproduced | Seen happening, with steps or a failing test |
| Code | Follows from reading the code, but not seen happening |
| Unverified | Suspected |

## Answering one

The lead developer tries to reproduce every finding before deciding, then fills in the Response section of the same file:

| Verdict | What it requires |
|---|---|
| Accepted | Reproduced. Link the fix and the test that failed before it |
| Accepted, different severity | Reproduced. Give the reason for the change |
| Rejected | Evidence that it does not happen: a test, steps or the exact code |
| Cannot reproduce | What was tried. Goes back to the auditor for more detail |
| Owner decision | Options and a recommendation |

No finding is left without a verdict. If the auditor disputes a rejection, they add new evidence once. If that does not settle it, the owner decides from a short summary of both sides. The auditor may re-check any fix.
