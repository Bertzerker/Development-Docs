# 02 · Scope a bug with `/grill-me` and `/plan`

[Course](README.md) · 10 minutes · **Antigravity App or CLI** · [Next → Evidence and `/browser`](03-evidence-and-browser.md)

A tester writes: "Canceling my medkit after reloading gave me extra scrap." Before editing `craft.mjs`, someone has to settle whether the game restricts cancellations **per item type**, **per order ID**, or **not at all**. Those rules produce completely different fixes.

Antigravity ships two built-in slash commands built for this step:

- **`/grill-me`** interviews you **one question at a time** (recommended answer first), inspecting the repo instead of asking what the code already answers. [Docs](https://antigravity.google/docs/commands/grill-me)
- **`/plan`** explores read-only and writes a reviewable **Implementation Plan artifact** you can comment on before approving execution. [Docs](https://antigravity.google/docs/plan)

## 1. Run a design interview without guessing

Start a fresh conversation in the practice `lab/` folder and hold back the refund rule on purpose.

```text
/grill-me A tester says "Canceling a medkit after reloading gave me
extra scrap." Read playtest.csv and craft.mjs first. Ask one question
at a time for any decision the code cannot answer, starting with what
uniqueness rule we intend for canceled crafting orders. Wait for my
answer before proposing a fix.
```

Compare how the three candidate rules change steps 4–6 of [playtest.csv](lab/playtest.csv):

| Candidate rule | Step 4 · repeat `C1` | Step 5 · queue `C2` (`medkit`) | Step 6 · stale `C1` | Intended final scrap |
| --- | --- | --- | --- | ---: |
| One cancel per item type | Ignore | Allowed | Ignored | 70 (breaks canceling `C2`!) |
| Once per order ID, only while pending | Ignore | Allowed | Ignore | 70 |
| Refund every cancel request | Refund 30 | Allowed | Refund 30 | 130 |

## 2. Combine `/plan` and `/grill-me`

Stacking both commands guarantees you get a written plan artifact and wait for explicit approval before any code changes, regardless of your plan review policy.

```text
/plan /grill-me Fix duplicate crafting refunds in craft.mjs without
breaking a second medkit order. Read playtest.csv, craft.mjs, and
acceptance.mjs first. Stop after creating the Implementation Plan
artifact and wait for my review.
```

In the Antigravity App, review the plan in the side panel, highlight any line to leave an inline comment, and wait until the scope, protected files, and verification commands are exact before clicking **Proceed**. In the CLI, run `/artifact` (or press `Ctrl+R`) to open, comment on (`c`), and approve (`y`) or reject (`n`) the plan. [Artifacts](https://antigravity.google/docs/artifacts)

## 3. Record a short decision note

Ask the agent to summarize only the agreed decision—not an implementation guess—when handing the ticket to QA or a teammate.

```text
Turn our agreed rule into a decision note under 90 words. State:
1. the rule (once per order ID, only while pending),
2. why order C2 matters as a control case,
3. one example that would break a per-item-type implementation, and
4. that the root cause is still open until reproduced.
```

<details>
<summary>Compare with a note ready for triage</summary>

Each crafting order ID may be refunded once per save, only while it sits in `pending`. Two orders for the same item (`C1` and `C2`, both `medkit`) are distinct transactions. A per-item-type guard fails as soon as a player queues and cancels `C2` after canceling `C1`. The trace confirms excess scrap starting at step 4 (130 vs. 100) and ending at 130 vs. 70. Whether reload is necessary remains open until tested without reloading.

</details>

## Use the same flow before building a feature

```text
/plan /grill-me Design a cancel button for a two-stage crafting queue
where step 1 consumes scrap and step 2 locks rare alloy. Ask one
question at a time about partial refunds, mid-craft disconnects, and
save compatibility before proposing code.
```

**Self-check** — If `/grill-me` asks you what fields `save` contains, it skipped reading `craft.mjs`. Point it at the file and reserve interview questions for decisions only a human can make.

[← First fix](01-first-fix.md) · [Next → Read traces and verify in `/browser`](03-evidence-and-browser.md)
