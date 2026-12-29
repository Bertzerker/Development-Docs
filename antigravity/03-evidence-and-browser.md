# 03 · Read traces and verify in `/browser`

[Course](README.md) · 15 minutes · **Antigravity App or CLI** · [Next → Surfaces and sandbox](04-surfaces-and-sandbox.md)

There are three separate questions here: how much extra scrap appeared, which step first broke the rule, and what caused it. The CSV answers the first two when paired with the design rule. You need a controlled replay—and optionally a live UI check—for the third.

## 1. Ask for arithmetic you can verify

Paste [playtest.csv](lab/playtest.csv) or mention `@playtest.csv` in chat.

```text
Starting scrap is 100. Each order ID refunds once per save, only while
pending. Analyze @playtest.csv. Show step, event, expected scrap,
observed scrap, cumulative excess, and new error introduced at each
step. Explain how you handled the empty fields on the reload row.
```

| Step | Event | Expected | Observed | Excess so far | New error |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | `queue C1` | 70 | 70 | 0 | 0 |
| 2 | `reload` | 70 | 70 | 0 | 0 |
| 3 | `cancel C1` | 100 | 100 | 0 | 0 |
| 4 | `cancel C1` | 100 | 130 | 30 | **30** |
| 5 | `queue C2` | 70 | 100 | 30 | **0** |
| 6 | `cancel C1` | 70 | 130 | 60 | **30** |

Step 5 catches a common counting mistake. The player is already 30 scrap ahead, and both columns drop by 30, so `queue C2` introduces **zero** new error. Summing the excess column double-counts the same defect.

## 2. Separate competing hypotheses

```text
Compare two hypotheses:
A. Reloading drops the list of canceled order IDs.
B. The cancel handler refunds even when the receipt list is intact.
Design the shortest sequence that distinguishes A from B. Predict both
scrap balances and name which save field to inspect after each step.
```

```mermaid
flowchart TD
    A["Queue C1 (100 → 70)"] --> B["Cancel C1 (70 → 100)"]
    B --> C["Cancel C1 again WITHOUT reloading"]
    C --> D{"Scrap after?"}
    D -- "130" --> E["Inspect cancel handler<br/>Reload was not required"]
    D -- "100" --> F["Add reload between cancels<br/>Compare canceled list before and after"]
    D -- "Other" --> G["Check setup and event order"]
```

Hitting 130 *without* reloading rules out "reload lost the receipt list" as the sole explanation. Inspect `craft.mjs` and the `canceled` array before naming a root cause.

## 3. Reproduce it live with `/browser`

The lab includes [workbench.mjs](lab/workbench.mjs), a zero-dependency local web server that calls `queue` and `cancel` directly from `craft.mjs`. Start it in a terminal inside the practice `lab/` folder (set `PORT` if 4173 is busy):

```sh
node workbench.mjs
```

Wait until it prints `Crafting workbench listening at http://127.0.0.1:4173`. Then ask Antigravity to drive the UI with `/browser`:

```text
/browser Open http://127.0.0.1:4173. Click "Queue C1 (30)", "Reload save",
"Cancel C1 (30)", "Cancel C1 (30)", "Queue C2 (30)", and "Cancel C1 (30)"
in that order. Capture a screenshot of the final state. Report the final
Scrap, Pending, and Canceled values plus any console errors. Do not edit
any files.
```

- **Antigravity App** (eligible accounts): runs in the built-in side-panel browser with a live cursor and a one-click **Stop** takeover button. [Browser command](https://antigravity.google/docs/commands/browser)
- **Antigravity CLI / IDE** (and Chrome fallback): attaches to local Google Chrome `v144+` via Chrome DevTools MCP (`chrome://inspect/#remote-debugging`, click **Allow** within 60 seconds).

Expect **Scrap: 130** (highlighted in orange), **Pending: `["C2"]`**, **Canceled: `["C1","C1","C1"]`** on the starter code. After applying the fix in [lesson 01](01-first-fix.md), **restart `node workbench.mjs`** (Node caches the imported module in memory) and re-run `/browser` to confirm **Scrap: 70**, **Pending: `["C2"]`**, **Canceled: `["C1"]`**.

## 4. Check an external claim without leaking traces

If you need to verify a documented Antigravity behavior (not your game trace), use `/antigravity-guide` or cite the official `.md` page directly—never paste private logs into public searches.

```text
/antigravity-guide Does /browser require external Chrome setup in the
Antigravity App vs. Antigravity CLI? Link the official docs page.
```

<details>
<summary>Self-check · Why restart workbench.mjs after patching craft.mjs?</summary>

The Node HTTP process imported `craft.mjs` once at startup and holds `save` in memory. Leaving the old server running makes `/browser` verify stale code. Always record which build or process restart produced a screenshot.

</details>

[← `/grill-me` and `/plan`](02-plan-and-grill.md) · [Next → Choose a surface and sandbox](04-surfaces-and-sandbox.md)
