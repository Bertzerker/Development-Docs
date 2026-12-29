# 06 · Review a convincing but wrong patch

[Course](README.md) · 15 minutes · **Codex + ChatGPT** · [Next → Skills](07-skills.md)

A teammate notices the game pays a delivery twice in a row. They add this line at the top of `deliver`.

```js
if (save.paid.at(-1) === job.id) return save;
```

The bug seems fixed when the tester repeats the first three steps. Can you find a shorter test that reveals what the patch missed?

## 1. Predict before you run

Paste the line above with the prompt below into ChatGPT, or ask Codex to read the function and reason about this proposed edit without applying it.

```text
The save starts at 100 credits with an empty paid array. A17 pays
40 and B22 pays 25. Each delivery ID pays once per save. The proposed
guard compares the incoming ID with only the last ID in paid.
Find the shortest sequence of completions that breaks this guard.
Show the balance and paid array after each step. Then give a different
bad fix and a sequence that catches it.
```

<details>
<summary>Reveal the counterexample</summary>

| Event | Last-ID guard | Correct behavior |
| --- | --- | --- |
| A17 | 140 · [A17] | 140 · [A17] |
| B22 | 165 · [A17, B22] | 165 · [A17, B22] |
| A17 | **205 · [A17, B22, A17]** | **165 · [A17, B22]** |

Two events can only produce an immediate repeat or two valid payouts. A third event makes a non-adjacent repeat possible. A different bad fix, paying once per route, fails as soon as B22 arrives.

</details>

## 2. Compare the candidate and the real change

If you want to run the experiment, use a fresh copy of the [starter](lab/reward.mjs). Insert the proposed guard before the return, leaving the rest intact. Keep your working solution separate.

```sh
node --test acceptance.mjs
node replay.mjs
```

| Implementation | Passed | Last balance in full replay | Review outcome |
| --- | ---: | ---: | --- |
| Starter | 3/5 | 245 | Pays every completion. |
| Last-ID guard | 4/5 | 205 | Forgets older receipts. |
| [Reference fix](01-first-fix.md#4-check-the-patch-yourself) | 5/5 | 165 | Meets the exercise contract. |

In the practice checkout with the real diff, use `/review` in an interactive CLI session or `codex review --uncommitted` in the shell. To compare a committed branch with a known local base, use `codex review --base main` if `main` is the intended base. Inspect the selected comparison first. [Code review](https://learn.chatgpt.com/docs/code-review) · [CLI commands](https://learn.chatgpt.com/docs/developer-commands?surface=cli)

For a focused review, send a normal message.

```text
Review the current reward diff without editing it. Trace A17, B22,
A17 and a reload between repeats. Check whether two independent saves
can both earn A17. For every concrete defect give the changed line,
the input sequence, the observed or predicted wrong result and a test.
Distinguish executed checks from reasoning. Report gaps separately.
```

## 3. Add a check the original suite missed

A duplicate might keep the balance correct while modifying an existing receipt array in place. The starter suite checks input preservation for a first delivery. Add a case for a save that already has a receipt. In your own practice branch, use a separate file named `preservation.test.mjs` in the lab.

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { deliver } from './reward.mjs';

test('paying B22 leaves the previous checkpoint intact', () => {
  const checkpoint = { credits: 140, paid: ['A17'] };
  const next = deliver(checkpoint, { id: 'B22', route: 'docks', reward: 25 });
  assert.deepEqual(next, { credits: 165, paid: ['A17', 'B22'] });
  assert.deepEqual(checkpoint, { credits: 140, paid: ['A17'] });
});
```

Run `node --test acceptance.mjs preservation.test.mjs`. Expect six passing tests with the reference fix. A mutation such as `save.paid.push(job.id)` can damage a checkpoint that another part of the game still holds.

**Self-check** — Would one check for a final balance of 165 be enough? A patch could hard-code the answer or corrupt the receipt list while keeping the total right. Compare the intermediate states, stored IDs and independent saves too.

[← Instructions](05-instructions.md) · [Next → Turn a review into a skill](07-skills.md)
