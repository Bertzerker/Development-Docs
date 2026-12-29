# Buff-stacking lab

## Scope

- Work in your assigned checkout or worktree. Check the branch and `git status` before editing.
- Keep `playtest.csv`, `replay.mjs`, and `acceptance.mjs` unchanged.
- Preserve the exported `applyBuff(save, buff)` and `tickBuffs(save, seconds)` signatures and the `{ baseSpeed, speed, buffs }` JSON save format.
- Matching `source` buffs refresh duration (`Math.max(remaining, duration)`) instead of stacking bonus speed. Distinct sources stack and expire independently.
- Derive `speed` from `baseSpeed` plus active `buffs`; never mutate input objects or arrays in place.

## Verification

- From `lab/` run `node replay.mjs` and `node --test acceptance.mjs`.
- Report the first divergent step before and after, final `speed` and `remaining`, test counts, and anything you could not run.
- Keep generated logs and personal saves out of Git.
