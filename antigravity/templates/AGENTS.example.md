# Crafting workbench lab

## Scope

- Work in your assigned checkout or worktree. Confirm the branch and existing edits before editing.
- Keep `playtest.csv`, `replay.mjs`, and `acceptance.mjs` unchanged.
- Preserve the exported `queue(save, order)` and `cancel(save, order)` signatures and the `{ scrap, pending, canceled }` JSON save format.
- Each order ID can refund at most once per save and only while pending. Different order IDs may craft the same item type.
- Refund the cost stored in `save.pending`, not the caller-supplied payload.

## Verification

- From the `lab/` directory run `node replay.mjs` and `node --test acceptance.mjs`.
- Report the first divergent step before and after the edit, final scrap balance, test counts, and anything you could not run.
- Keep generated logs, screenshots, and personal saves out of version control.
