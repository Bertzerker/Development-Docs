# 03 · Read a trace and plan before editing

[Course](README.md) · 15 minutes · **Claude Code** · [Next → Checkpoints and `/rewind`](04-checkpoints-and-rewind.md)

The CSV answers two questions immediately: **when** did the stat first diverge, and **how much** excess speed appeared? Separating *reload* from *stacking* takes one tiny experiment—before anyone edits code.

## 1. Check the arithmetic step by step

Paste [playtest.csv](lab/playtest.csv) or reference it inside Plan Mode:

```text
Starting baseSpeed is 100. Matching buff sources refresh duration
without stacking. Analyze playtest.csv step by step: expected speed,
observed speed, cumulative excess, new error introduced, and remaining
timers. Explain the empty fields on reload and tick rows. Do not edit.
```

| Step | Event | Expected speed | Observed speed | Excess | New error | Expected `remaining` | Observed `remaining` |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| 1 | `apply haste 30` | 120 | 120 | 0 | 0 | `30` | `30` |
| 2 | `tick 10` | 120 | 120 | 0 | 0 | `20` | `20` |
| 3 | `reload` | 120 | 120 | 0 | 0 | `20` | `20` |
| 4 | `apply haste 30` | 120 | 140 | +20 | **+20** | `30` | `20\|30` |
| 5 | `apply tailwind 10` | 135 | 155 | +20 | **0** | `30\|10` | `20\|30\|10` |
| 6 | `tick 10` | 120 | 140 | +20 | **0** | `20` | `10\|20` |

Steps 5 and 6 introduce **zero** new error—the `+20` excess simply persists from step 4. Summing the excess column would triple-count a single mistake.

## 2. Separate competing hypotheses

```mermaid
flowchart TD
    A["Apply haste (+20, 30s) → 120"] --> B["Tick 10s (remaining 20s)"]
    B --> C["Apply haste (+20, 30s) WITHOUT reloading"]
    C --> D{"Speed and buffs?"}
    D -- "140 · 2 entries" --> E["Inspect applyBuff<br/>Reload was not required"]
    D -- "120 · remaining 30" --> F["Add reload before step 4<br/>Inspect serialization"]
    D -- "120 · remaining 20" --> G["Refresh skipped!<br/>Inspect duplicate guard"]
```

## 3. Draft the change in Plan Mode

Press `Shift+Tab` to cycle into **Plan Mode** (or launch `claude --permission-mode plan`) inside `claude-code/lab/`.

```text
Inspect buff.mjs, replay.mjs, and acceptance.mjs. Propose the smallest
change that prevents duplicate stacking, refreshes remaining duration
with Math.max(remaining, duration), keeps tailwind independent, and
computes speed from baseSpeed + active buffs. List the exact file to
edit and the before/after verification commands. Stop at the plan.
```

Approve the plan only once it confirms `buff.mjs` is the sole edited file and `playtest.csv`, `replay.mjs`, and `acceptance.mjs` remain untouched.

<details>
<summary>Self-check · What if the trace didn't include the `remaining_after` column?</summary>

You would catch the starter's speed spike (`140` at step 4), but you would *miss* a silent skipped-refresh bug (`120` at step 4, expiring 10 seconds too early). Always log durable state alongside player-visible stats. [See lesson 05](05-review.md).

</details>

[← Memory and rules](02-memory-and-rules.md) · [Next → Checkpoints and `/rewind`](04-checkpoints-and-rewind.md)
