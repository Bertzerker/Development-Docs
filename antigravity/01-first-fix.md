# 01 · One order, two refunds

[Course](README.md) · 15 minutes · **Antigravity App or CLI** · [Next → `/grill-me` and `/plan`](02-plan-and-grill.md)

A player starts with 100 scrap. A medkit costs 30 scrap to queue. They queue `C1`, reload the save, and cancel `C1` twice. They end up with 130 scrap instead of 100. Later they queue `C2`, and a stale cancel for `C1` refunds another 30.

**Design decision** — Each order ID can be refunded once per save and only while it is pending. A repeat cancel leaves `scrap`, `pending`, and `canceled` unchanged. A second order for the same item type (`medkit`) still works normally.

## 1. Find the first wrong number

Open [Antigravity](https://antigravity.google/docs/getting-started) (App or CLI). Attach [playtest.csv](lab/playtest.csv) or paste its six rows under this prompt.

```text
I started with 100 scrap and empty pending and canceled lists. Each
order ID can refund once per save, only while pending. Reload preserves
the save. Read the attached playtest trace. Show step, expected scrap,
observed scrap, and excess scrap. Identify the first mismatch. Give me
one experiment that tells me whether reloading is necessary for the
bug. Do not edit files or assume a cause.
```

**Check the arithmetic.** Steps 1–3 end at 100 scrap. Step 4 cancels `C1` a second time and jumps to 130 (+30 excess). Step 5 queues `C2` for 30, dropping from 130 to 100 (expected 70, still +30 excess). Step 6 replays `C1` again and reaches 130 instead of 70 (+60 excess).

## 2. Run the exact case

Use a checkout of this repository, Git, and Node.js 22 or newer. The lab uses only built-in Node modules. Open a terminal at the repository root and create a disposable worktree so your main checkout stays clean. Pick unused names if you have run this before.

```sh
git worktree add -b practice/crafting ../crafting-practice HEAD
cd ../crafting-practice/antigravity/lab
git status --short --branch
node --version
node replay.mjs
node --test acceptance.mjs
```

**Expected starter result** — Three tests pass and two fail. Test 2 fails after a serialized reload. Test 4 fails when `C1` replays while `C2` is pending—with no reload at all.

| File | Role |
| --- | --- |
| [playtest.csv](lab/playtest.csv) | Captured baseline. Keep it unchanged even after the fix. |
| [replay.mjs](lab/replay.mjs) | Replays the same six events and prints a fresh CSV trace. |
| [craft.mjs](lab/craft.mjs) | The only file to change in this exercise. |
| [acceptance.mjs](lab/acceptance.mjs) | Five built-in Node checks for the agreed contract. |
| [workbench.mjs](lab/workbench.mjs) | Optional local browser UI used in [lesson 03](03-evidence-and-browser.md). |

## 3. Hand the case to Antigravity

Open the practice **lab** folder as a project in the Antigravity App (or run `agy` there). [Surfaces and sandbox](04-surfaces-and-sandbox.md) covers permissions and flags. Send this as a normal message.

```text
Work in the practice lab folder. Confirm the branch and existing edits.
Run node replay.mjs and node --test acceptance.mjs before editing.
Each order ID refunds once per save and only while pending, using the
cost stored in save.pending. Another order for the same item type must
still queue and cancel cleanly. Preserve the queue and cancel signatures
and the JSON save format. Do not mutate inputs.
Change only craft.mjs. Keep the CSV, replay, and tests intact. Run both
commands again. Report the first changed step, the final scrap balance,
and before/after test counts. Leave the patch uncommitted for review.
```

## 4. Check the patch yourself

Review the diff in the Antigravity side panel (or `/diff` in the CLI), then confirm from the lab terminal:

```sh
git status --short
git diff HEAD -- craft.mjs
node replay.mjs
node --test acceptance.mjs
```

| Check | Starter | Corrected |
| --- | --- | --- |
| Scrap by step | 70 → 70 → 100 → 130 → 100 → 130 | 70 → 70 → 100 → 100 → 70 → 70 |
| Canceled IDs at the end | `C1, C1, C1` | `C1` |
| Passing checks | 3 of 5 | 5 of 5 |

<details>
<summary>Reference solution and why it works</summary>

Replace `cancel` in `craft.mjs` inside your practice folder if you want to compare implementations.

```js
export function cancel(save, order) {
  const target = save.pending.find((entry) => entry.id === order.id);
  if (!target || save.canceled.includes(order.id)) return save;
  return {
    ...save,
    scrap: save.scrap + target.cost,
    pending: save.pending.filter((entry) => entry.id !== order.id),
    canceled: [...save.canceled, order.id],
  };
}
```

Checking both `save.pending` and `save.canceled` guarantees an order only refunds while it is actually queued and never twice. Reading `target.cost` from the save prevents a caller from spoofing a higher refund amount. Returning `save` unchanged on a duplicate keeps `scrap`, `pending`, and `canceled` consistent.

This exercise assumes a valid save with unique queued order IDs and single-threaded ordered events. Concurrent server requests, crafting completion, and legacy saves without `canceled` need separate tests.

</details>

**Try it in your game.** Replace `medkit` with a skill-tree respec, shop cancellation, or auction listing. Decide what identifies one refundable action before letting anyone edit code.

[Next → Scope a bug with `/grill-me` and `/plan`](02-plan-and-grill.md) · [Jump to patch review](06-review.md)
