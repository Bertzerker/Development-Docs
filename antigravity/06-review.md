# 06 · Review a convincing but wrong patch

[Course](README.md) · 15 minutes · **Antigravity App or CLI** · [Next → `/learn` and skills](07-skills-and-learn.md)

A teammate notices step 4 refunded `C1` when the crafting queue was empty. They add one line at the top of `cancel` in `craft.mjs`:

```js
if (save.pending.length === 0) return save;
```

The bug vanishes on steps 1–4. Find the shortest test that still breaks this patch.

## 1. Predict before you run

Paste that line into Antigravity without letting it edit anything.

```text
The save starts at 100 scrap with empty pending and canceled lists.
Medkits cost 30 scrap. Each order ID refunds once per save, only while
pending. The proposed guard returns early when save.pending is empty.
Find the shortest event sequence that breaks this guard. Show scrap,
pending, and canceled after each step. Then give a second tempting bad
fix (plus a sequence that catches it). Do not edit files.
```

<details>
<summary>Reveal the counterexample</summary>

| Event | `pending.length === 0` guard | Correct behavior |
| --- | --- | --- |
| `queue C1` | 70 · `[C1]` · `[]` | 70 · `[C1]` · `[]` |
| `cancel C1` | 100 · `[]` · `[C1]` | 100 · `[]` · `[C1]` |
| `queue C2` | 70 · `[C2]` · `[C1]` | 70 · `[C2]` · `[C1]` |
| `cancel C1` | **100 · `[C2]` · `[C1, C1]`** | **70 · `[C2]` · `[C1]`** |

Once `C2` is in the queue, `pending.length` is 1, so the stale cancel of `C1` slips straight through. A second bad fix—blocking any repeat of `order.item` (`medkit`)—breaks as soon as a player legitimately cancels `C2`.

</details>

## 2. Compare all three implementations

To test the bad guard yourself, use a fresh scratch copy of [craft.mjs](lab/craft.mjs), insert `if (save.pending.length === 0) return save;` at the top of `cancel`, and run:

```sh
node --test acceptance.mjs
node replay.mjs
```

| Implementation | Passed | Final scrap in full replay | Review outcome |
| --- | ---: | ---: | --- |
| Starter | 3/5 | 130 | Refunds every cancel unconditionally. |
| `pending.length === 0` guard | 4/5 | 100 | Fails step 6 whenever *another* order is queued. |
| [Reference fix](01-first-fix.md#4-check-the-patch-yourself) | 5/5 | 70 | Checks `pending`, checks `canceled`, uses stored cost. |

For reviewing your real diff, open **Review Changes** in the Antigravity App (you can leave inline comments directly on diff lines) or run `/diff` in the CLI. Pair it with a read-only review prompt:

```text
Review the uncommitted diff in craft.mjs without editing files. Trace
C1 queued, reloaded, canceled twice, then C2 queued and C1 canceled
again. Check whether two independent saves can both cancel C1 and
whether a caller passing cost: 999 can spoof the refund. For each
defect, quote the line, sequence, wrong result, and smallest failing
test. Separate executed checks from static reasoning.
```

[Review changes](https://antigravity.google/docs/review-changes)

## 3. Add the check the starter suite missed

The starter suite verifies input preservation when only one order is queued. It does **not** check what happens when canceling `C1` while `C2` is still pending—or when the caller spoofs `order.cost`. In your practice branch, create `antigravity/lab/preservation.test.mjs`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { cancel } from './craft.mjs';

test('canceling C1 while C2 is pending leaves the previous checkpoint intact', () => {
  const checkpoint = {
    scrap: 40,
    pending: [
      { id: 'C1', item: 'medkit', cost: 30 },
      { id: 'C2', item: 'medkit', cost: 30 },
    ],
    canceled: [],
  };
  const next = cancel(checkpoint, { id: 'C1', item: 'medkit', cost: 999 });
  assert.deepEqual(next, {
    scrap: 70,
    pending: [{ id: 'C2', item: 'medkit', cost: 30 }],
    canceled: ['C1'],
  });
  assert.deepEqual(checkpoint, {
    scrap: 40,
    pending: [
      { id: 'C1', item: 'medkit', cost: 30 },
      { id: 'C2', item: 'medkit', cost: 30 },
    ],
    canceled: [],
  });
});
```

Run `node --test acceptance.mjs preservation.test.mjs`. Expect **6/6 passing** with the reference fix. Any patch that mutates `save.canceled.push(order.id)` or trusts `order.cost` instead of `target.cost` fails immediately.

**Self-check** — Could a single check asserting "final scrap is 70" catch all of these bugs? No: a patch could mutate an earlier checkpoint, trust a spoofed cost, or leave `canceled` full of duplicates while hitting 70 on one happy path.

[← Rules and permissions](05-rules-and-permissions.md) · [Next → Capture fixes with `/learn` and skills](07-skills-and-learn.md)
