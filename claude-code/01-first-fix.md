# 01 · One potion, double speed

[Course](README.md) · 15 minutes · **Claude Code** · [Next → `CLAUDE.md`, `AGENTS.md`, and rules](02-memory-and-rules.md)

A player starts at 100 speed. Drinking a haste tonic (`+20` speed, `30s`) raises speed to 120. After 10 seconds they reload their save and drink another haste tonic. Speed jumps to **140** instead of refreshing at 120—and after a `tailwind` buff (`+15`, `10s`) expires, speed settles back to **140** with two haste timers still ticking.

**Design decision** — Buffs with the same `source` refresh duration (`Math.max(remaining, duration)`) instead of stacking bonus speed. Distinct sources (`haste` and `tailwind`) stack and expire independently. `speed` must always match `baseSpeed` plus active buffs.

## 1. Find the first wrong number

Open Claude Code (or any chat) and paste [playtest.csv](lab/playtest.csv) under this prompt.

```text
Base speed is 100. Matching buff sources refresh duration instead of
stacking. Distinct sources stack and expire independently. Read the
attached playtest trace. Show step, expected speed, observed speed,
excess speed, and expected remaining timers. Name the first mismatch
and one experiment that tests whether reload is necessary. Do not
edit files yet.
```

**Check the arithmetic.** Steps 1–3 match (`120`, `20s`). Step 4 reapplies `haste` and jumps to `140` with `20|30` remaining (first mismatch: **+20** excess). Step 5 adds `tailwind` (`+15`, `10s`) to reach `155` (expected `135`, still `+20` excess—zero new error). Step 6 ticks `10s`: `tailwind` expires, leaving `140` instead of `120` with `10|20` instead of `20`.

## 2. Run the exact case

Use a checkout of this repository, Git, and Node.js 22+. Create a disposable worktree so `main` stays untouched.

```sh
git worktree add -b practice/buffs ../buffs-practice HEAD
cd ../buffs-practice/claude-code/lab
git status --short --branch
node --version
node replay.mjs
node --test acceptance.mjs
```

**Expected starter result** — **3 of 5** tests pass and **2 fail** (test 2 fails on stacking after reload; test 4 fails on duplicate stacking + speed `140` instead of `120`).

| File | Role |
| --- | --- |
| [playtest.csv](lab/playtest.csv) | Captured baseline. Keep it unchanged even after fixing `buff.mjs`. |
| [replay.mjs](lab/replay.mjs) | Replays the six events and prints a fresh CSV trace. |
| [buff.mjs](lab/buff.mjs) | The only file to edit in this exercise. |
| [acceptance.mjs](lab/acceptance.mjs) | Five built-in Node checks covering stacking, refresh, reload, and save slots. |

## 3. Hand the case to Claude Code

Start `claude` inside `claude-code/lab/` and send this scoped prompt:

```text
Work in the practice lab folder. Confirm the branch and git status
first. Run node replay.mjs and node --test acceptance.mjs before
editing. Matching buff sources must refresh duration without stacking
bonus speed, using Math.max(remaining, duration). Distinct sources
must stack and expire independently. Derive speed from baseSpeed plus
active buffs. Preserve applyBuff/tickBuffs signatures and the JSON
save format. Do not mutate inputs.
Edit only buff.mjs. Keep playtest.csv, replay.mjs, and acceptance.mjs
unchanged. Run both commands again, report the first changed step,
final speed/remaining, and before/after test counts. Leave it
uncommitted for review.
```

## 4. Check the patch yourself

```sh
git status --short
git diff HEAD -- buff.mjs
node replay.mjs
node --test acceptance.mjs
```

| Check | Starter | Corrected |
| --- | --- | --- |
| Speed by step | 120 → 120 → 120 → 140 → 155 → 140 | 120 → 120 → 120 → 120 → 135 → 120 |
| Final `remaining` | `10\|20` | `20` |
| Passing checks | 3 of 5 | 5 of 5 |

<details>
<summary>Reference solution and why it works</summary>

Replace `buff.mjs` in your practice checkout to compare implementations:

```js
const totalSpeed = (baseSpeed, buffs) =>
  baseSpeed + buffs.reduce((sum, buff) => sum + buff.bonus, 0);

export function applyBuff(save, buff) {
  const existing = save.buffs.find((entry) => entry.source === buff.source);
  const nextBuffs = existing
    ? save.buffs.map((entry) =>
        entry.source === buff.source
          ? {
              source: entry.source,
              bonus: Math.max(entry.bonus, buff.bonus),
              remaining: Math.max(entry.remaining, buff.duration),
            }
          : entry,
      )
    : [
        ...save.buffs,
        { source: buff.source, bonus: buff.bonus, remaining: buff.duration },
      ];
  return {
    ...save,
    speed: totalSpeed(save.baseSpeed, nextBuffs),
    buffs: nextBuffs,
  };
}

export function tickBuffs(save, seconds) {
  const nextBuffs = save.buffs
    .map((entry) => ({ ...entry, remaining: entry.remaining - seconds }))
    .filter((entry) => entry.remaining > 0);
  return {
    ...save,
    speed: totalSpeed(save.baseSpeed, nextBuffs),
    buffs: nextBuffs,
  };
}
```

Recomputing `speed` from `baseSpeed` + `buffs` eliminates drift between two copies of the same truth. Returning fresh objects/arrays leaves earlier checkpoints untouched.

</details>

**Try it in your game.** Swap `haste` for a shield regen aura, poison DoT, or stealth timer. Decide whether a stronger re-application overwrites, takes `max`, or stacks *before* writing code.

[Next → `CLAUDE.md`, `AGENTS.md`, and rules](02-memory-and-rules.md) · [Jump to patch review](05-review.md)
