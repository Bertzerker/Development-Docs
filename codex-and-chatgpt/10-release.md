# 10 · Make a release call

[Course](README.md) · 15 minutes · **Codex + ChatGPT** · [Next → More game workflows](recipes.md)

The lab now pays each delivery once. A player asks, “Will this fix my old save?” The answer depends on what you actually tested.

## 1. Capture the facts

In the corrected lab, run these as separate commands. Record the revision, local changes, runtime and exit status alongside the output. Add `preservation.test.mjs` to the last command if you completed [lesson 06](06-review.md).

```sh
git rev-parse --short HEAD
git status --short
node --version
node replay.mjs
node --test acceptance.mjs
```

| Evidence | Claim it supports | Open question |
| --- | --- | --- |
| The corrected trace ends at 165 | The two distinct jobs pay once in the replay. | Does the actual mission emit the same IDs? |
| A repeated A17 after JSON reload leaves 140 | This saved receipt survived the lab's round trip. | Is the engine's save serializer equivalent? |
| Two independent fresh saves each earn 40 | Rewards are scoped correctly for this case. | What happens when older saves lack receipts? |
| A prior player already has 245 | The starting state includes an overpayment. | Does the team want a migration, compensation or no adjustment? |

## 2. Make a repeatable report

The test process should determine whether the check passes. Use Codex for interpreting the output. For a single report, paste the results into a chat. To run the same analysis from a terminal in the Git checkout, use `codex exec`. It accepts input from a pipe and prints its final response to standard output. [Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)

```sh
node replay.mjs | codex exec --sandbox read-only "Analyze the supplied CSV only. Start at 100. Pay each delivery ID once per save. Report the first divergent step or none, the final balance and one thing this trace cannot prove. Do not call tools."
```

Expect **step 3, 245** on the starter or **no divergence, 165** on the reference fix. A successful report command alone says nothing about the test exit status. In CI, keep the test step separate so a failed assertion still fails the job.

## 3. Ask ChatGPT for two drafts

Paste the actual results above the prompt, including failures and skipped checks. For this exercise, the evidence is limited to the JavaScript lab.

```text
Turn the attached evidence into two drafts. Write a two-sentence note
for players about the behavior under test. Then write an internal
release decision with the tested revision, scope, missing evidence and
one next action. Label anything unknown. Do not claim a shipped build,
a fix for existing balances, or a full engine test without evidence.
```

**Example player draft** — “We’re testing a fix for deliveries that pay again after a reload. Completing a different job on the same route should still earn its own reward.”

**Example internal decision** — “The simulation ends at 165 and all five acceptance checks pass. Hold the game release until QA repeats the sequence on a packaged build and checks a save created before the patch. Historical balances remain a separate design decision.”

## 4. Schedule only after a manual run

For a repeating review, try the prompt below once in a regular chat with the intended inputs. If scheduled tasks are available, choose the schedule, time zone and source explicitly. Desktop tasks that need local files require the computer and app to remain running. A web task needs an accessible upload or connected source. Review the first result and pause the task when the playtest ends. [Scheduled tasks](https://learn.chatgpt.com/docs/automations)

```text
Every Friday at 15:00 Europe/Berlin, review the latest two approved
playtest reports available in this project. Show build IDs, changes
in failing scenarios and tests missing from either build. If the
reports are stale or incomparable, explain why. Return a private draft
here. Do not post, change issues or edit the repository.
```

**Self-check** — The last good run was Tuesday and Friday's build never produced a report. A useful summary flags the missing build. It should never turn missing data into a clean bill of health.

[← Parallel work](09-parallel.md) · [More game workflows](recipes.md) · [Quick reference](reference.md)
