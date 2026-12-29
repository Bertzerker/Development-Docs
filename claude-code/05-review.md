# 05 · Review a convincing but wrong patch

[Course](README.md) · 15 minutes · **Claude Code** · [Next → Skills and custom commands](06-skills-and-commands.md)

A teammate sees `haste` stacking on step 4 and adds one guard line at the top of `applyBuff` in `buff.mjs`:

```js
if (save.buffs.some((b) => b.source === buff.source)) return save;
```

Now re-run `replay.mjs`: **every single number in the `speed_after` column matches!** What broke?

## 1. Predict the hidden regression

Paste that guard line into Claude Code without allowing edits:

```text
The save starts at baseSpeed 100. Matching sources must refresh
remaining duration without stacking bonus speed. A proposed patch
returns save unchanged if buff.source already exists in save.buffs.
Show speed AND remaining after: apply haste (30s), tick 10s, apply
haste (30s), tick 20s. Contrast with the expected result. Do not edit.
```

<details>
<summary>Reveal the counterexample</summary>

| Event | Skip-without-refresh guard | Correct behavior |
| --- | --- | --- |
| `apply haste (30s)` | 120 · `[haste: 30]` | 120 · `[haste: 30]` |
| `tick 10s` | 120 · `[haste: 20]` | 120 · `[haste: 20]` |
| `apply haste (30s)` | 120 · **`[haste: 20]`** | 120 · **`[haste: 30]`** |
| `tick 20s` | **100 · `[]`** | **120 · `[haste: 10]`** |

The player loses haste **10 seconds early** because drinking a second potion never refreshed the timer—yet every `speed_after` row in `playtest.csv` looked fine!

</details>

## 2. Compare all three implementations

| Implementation | Passed | Step 6 `speed` | Step 6 `remaining` | Outcome |
| --- | ---: | ---: | --- | --- |
| Starter | 3/5 | 140 | `10\|20` | Stacks duplicates and leaks speed. |
| Skip-without-refresh | 4/5 | 120 | **`10`** | Hides timer loss on the `speed` column. |
| [Reference fix](01-first-fix.md#4-check-the-patch-yourself) | 5/5 | 120 | `20` | Refreshes timer, recomputes `speed`. |

Run the bundled `/code-review` skill on your real diff, or ask for a structured read-only pass:

```text
/code-review Review the uncommitted diff in buff.mjs. Trace duplicate
haste after a reload, distinct tailwind stacking, timer refresh after
tick 10s, two independent saves, and checkpoint immutability. Quote the
exact line for any defect and separate executed checks from reasoning.
```

## 3. Add a checkpoint preservation test

The starter tests check input preservation on a single `haste` buff, not when refreshing `haste` alongside `tailwind`. In your practice branch, create `claude-code/lab/preservation.test.mjs`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { applyBuff } from './buff.mjs';

test('refreshing haste while tailwind is active leaves the previous checkpoint intact', () => {
  const checkpoint = {
    baseSpeed: 100,
    speed: 135,
    buffs: [
      { source: 'haste', bonus: 20, remaining: 20 },
      { source: 'tailwind', bonus: 15, remaining: 10 },
    ],
  };
  const next = applyBuff(checkpoint, { source: 'haste', bonus: 20, duration: 30 });
  assert.deepEqual(next, {
    baseSpeed: 100,
    speed: 135,
    buffs: [
      { source: 'haste', bonus: 20, remaining: 30 },
      { source: 'tailwind', bonus: 15, remaining: 10 },
    ],
  });
  assert.deepEqual(checkpoint, {
    baseSpeed: 100,
    speed: 135,
    buffs: [
      { source: 'haste', bonus: 20, remaining: 20 },
      { source: 'tailwind', bonus: 15, remaining: 10 },
    ],
  });
});
```

Run `node --test acceptance.mjs preservation.test.mjs`. Expect **6/6 passing** with the reference fix.

<details>
<summary>Self-check · Why wasn't checking `speed === 120` on step 6 enough?</summary>

Both the skip-without-refresh guard and the reference fix end step 6 at `speed: 120`. Only inspecting `remaining` (or ticking another 20s) exposes the silent 10-second regression.

</details>

[← Checkpoints and `/rewind`](04-checkpoints-and-rewind.md) · [Next → Skills and merged custom commands](06-skills-and-commands.md)
