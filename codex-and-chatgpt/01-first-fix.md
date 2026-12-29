# 01 · One delivery, two payouts

[Course](README.md) · 15 minutes · **ChatGPT + Codex** · [Next → Project briefs](02-projects.md)

A player starts with 100 credits. The docks job pays 40. They complete it, reload the game and receive another 40 for the same delivery. A second job on the same route must still pay.

**Design decision** — Each delivery ID pays once per save. A repeat leaves both the balance and the list of paid IDs unchanged.

## 1. Find the first wrong number

In [ChatGPT](https://chatgpt.com/), attach [playtest.csv](lab/playtest.csv) or paste its contents under this prompt. If you only have a browser, you can complete this step and [the next two lessons](02-projects.md) without a checkout.

```text
I started with 100 credits. Each delivery ID can pay once per save.
Reload preserves the save. Read the attached playtest trace.
Show step, expected balance, observed balance and excess credits.
Identify the first mismatch. Give me one experiment that would tell
me whether reloading is necessary for the bug. Do not assume a cause.
```

**Check the arithmetic.** After step 2 you still have 140. Step 3 pays A17 a second time. B22 earns 25 legitimately. At the end you have 245 credits but should have 165. An answer that discards B22 would underpay the player.

## 2. Run the exact case

Use a checkout of this repository, Git and Node.js 22 or newer. The exercise uses only built-in Node modules. Open a terminal at the repository root. The following commands create a separate folder and branch from your current commit. Pick unused names if you have run this before.

```sh
git worktree add -b practice/rewards ../rewards-practice HEAD
cd ../rewards-practice/codex-and-chatgpt/lab
git status --short --branch
node --version
node replay.mjs
node --test acceptance.mjs
```

**Expected starter result** — Three tests pass and two fail. One failure involves reloading a save. The other reproduces the problem by completing a different job between two copies of A17, without reloading at all.

| File | Role |
| --- | --- |
| [playtest.csv](lab/playtest.csv) | Original capture. Keep it unchanged even after the fix. |
| [replay.mjs](lab/replay.mjs) | Replays the same five events and prints a fresh trace. |
| [reward.mjs](lab/reward.mjs) | The only file to change in this exercise. |
| [acceptance.mjs](lab/acceptance.mjs) | Five checks for the agreed behavior. |

## 3. Hand the case to Codex

Open the practice **lab** folder in Codex, or run `codex` there and sign in if prompted. [Setup and permissions](04-codex.md) covers the clients. Send this as a normal message.

```text
Work in the practice lab folder. Confirm the branch and existing edits.
Run node replay.mjs and node --test acceptance.mjs before editing.
Each delivery ID pays once per save, including across reloads. A second
delivery on the same route must still pay. Preserve the JSON save format
and leave the input object unchanged.
Change only reward.mjs. Keep the fixture and tests intact. Run both
commands again. Report the first changed step, the final balance and
the before/after test counts. Leave the patch uncommitted for review.
```

## 4. Check the patch yourself

Back in the lab terminal, run the commands below. Look at the changed files as well as the numbers.

```sh
git status --short
git diff HEAD -- reward.mjs
node replay.mjs
node --test acceptance.mjs
```

| Check | Starter | Corrected |
| --- | --- | --- |
| Balance by step | 140 → 140 → 180 → 205 → 245 | 140 → 140 → 140 → 165 → 165 |
| Paid IDs at the end | A17, A17, B22, A17 | A17, B22 |
| Passing checks | 3 of 5 | 5 of 5 |

<details>
<summary>Reference solution and why it works</summary>

Replace the contents of `reward.mjs` in the practice folder with this version if you want to compare implementations.

```js
export function deliver(save, job) {
  if (save.paid.includes(job.id)) return save;
  return {
    ...save,
    credits: save.credits + job.reward,
    paid: [...save.paid, job.id],
  };
}
```

The receipt travels with the save. Checking it before either update keeps both fields consistent. A new job on the same route has a different ID and still earns its reward. Returning the same save object on a duplicate is allowed by this exercise.

This assumes a valid save with a `paid` array and a single ordered stream of events. Concurrent writes, old save formats and historical overpayments need separate tests.

</details>

**Try it in your game.** Replace A17 with a quest reward, an achievement or a collectible. Decide whether the receipt belongs to a run, a character or an account before asking anyone to write code.

[Next → Give ChatGPT a project brief](02-projects.md) · [Jump to the patch review](06-review.md)
