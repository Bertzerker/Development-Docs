# Delivery lab

## Scope

- Work in your assigned checkout. Check the branch and existing edits first.
- Keep the replay sequence, captured CSV and acceptance tests intact.
- Preserve the public `deliver(save, job)` interface and the JSON save format.
- A delivery ID earns its reward once per save. Different IDs may share a route.

## Verification

- From the lab directory run `node replay.mjs` and `node --test acceptance.mjs`.
- Compare the first divergent step before and after the edit. Report the final balance, test counts and anything you could not run.
- Keep generated logs and personal saves out of the repository.
