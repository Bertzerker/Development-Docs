# 10 · Release checks, headless CI, and automations

[Course](README.md) · 15 minutes · **Antigravity CLI + App** · [Next → More game workflows](recipes.md)

The lab now refunds each order once. A player asks: "Will this restore the scrap my old save already lost or gained?" Your answer depends strictly on what you actually tested.

## 1. Capture the facts first

In the patched `lab/` checkout, run each check separately and record the commit, local status, runtime, exit status, and output (add `preservation.test.mjs` if you completed [lesson 06](06-review.md)):

```sh
git rev-parse --short HEAD
git status --short
node --version
node replay.mjs
node --test acceptance.mjs
```

| Evidence | Claim it supports | Open question |
| --- | --- | --- |
| Corrected replay ends at 70 | Duplicate/stale cancels of `C1` do not double-refund in the lab. | Does the real game emit stable order IDs? |
| Repeat cancel after JSON reload stays at 100 | `pending` and `canceled` survived this JSON round trip. | Is the engine's save serializer equivalent? |
| Two fresh saves both cancel `C1` independently | Uniqueness is scoped per save slot here. | What happens to legacy saves missing `canceled`? |
| Existing player save already shows 130 | Starting state contains historical excess scrap. | Does design want a migration, wipe, or no change? |

## 2. Run headless analysis with `agy -p`

Let the **test process** decide pass/fail. Use headless Antigravity (`agy -p`) only to summarize or parse evidence into a predictable JSON structure. [Headless mode](https://antigravity.google/docs/cli/headless)

Pass the schema file [templates/report-schema.json](templates/report-schema.json) rather than an inline JSON string—especially on Windows PowerShell 5.1, which strips double quotes from inline JSON arguments:

```powershell
# PowerShell (run from antigravity/lab)
$trace = (node replay.mjs) -join "`n"
agy -p "Analyze ONLY this CSV trace. Start at 100 scrap. Each order ID refunds once while pending. Do not call tools.`n$trace" `
  --mode plan `
  --output-format json `
  --json-schema ..\templates\report-schema.json `
  --print-timeout 5m
```

```sh
# Bash / zsh (run from antigravity/lab)
trace="$(node replay.mjs)"
agy -p "Analyze ONLY this CSV trace. Start at 100 scrap. Each order ID refunds once while pending. Do not call tools.
$trace" \
  --mode plan \
  --output-format json \
  --json-schema ../templates/report-schema.json \
  --print-timeout 5m | jq '.structured_output'
```

Expect `first_divergent_step: 4, final_scrap: 130` on the starter, or `first_divergent_step: null, final_scrap: 70` on the reference fix.

> **CI invariant** — Always check the `node --test` exit code **separately** from `agy -p`. Headless mode exits `0` even if a tool call is soft-denied by policy; check the JSON envelope's `status === "SUCCESS"` before trusting `structured_output`.

## 3. Draft two honest release notes

Paste the actual command outputs (including failures, skips, and unrun checks) above this prompt:

```text
Turn the attached evidence into two drafts.
1. A two-sentence player note about the behavior under test.
2. An internal release call with tested revision, scope, missing
   evidence, and one next action.
Label every unknown explicitly. Do not claim a shipped build, a fix
for existing saves, or a full engine test without evidence.
```

**Example player draft** — "We are testing a fix for crafting cancellations that refund scrap more than once after a reload or repeat click. Canceling a different order for the same item should still work normally."

**Example internal decision** — "In the Node lab, the replay ends at 70 scrap and 5/5 acceptance checks pass (plus 6/6 with `preservation.test.mjs`). Hold the game release until QA replays the flow in a packaged build and tests a save created before the patch. Historical over-refunded saves remain an open design call."

## 4. Pick `/schedule` vs. `/automation`

Test any recurring review prompt **manually once** before automating it.

| Need | Command | Scope and key detail |
| --- | --- | --- |
| Check-in timer or CI poll during this task | `/schedule` | Current conversation only; keeps full thread context. |
| Recurring weekly report across restarts | `/automation` *(App/Web)* | Saves `sidecar.json` locally (`~/.gemini/config/sidecars/`) or runs in Remote Agents cloud. |

[Schedule](https://antigravity.google/docs/commands/schedule) · [Automation](https://antigravity.google/docs/commands/automation)

```text
/automation Every Friday at 15:00 Europe/Berlin, review the latest two
approved playtest reports in [folder/source]. List build IDs, failing
scenarios, and checks missing from either build. If a report is stale
or incomparable, say why. Return a private summary; do not edit code
or post to issues.
```

Before relying on an automation unattended:

1. Accept the guided **test run** so Antigravity records scoped `agent_permissions` (unattended runs auto-deny anything that would normally ask).
2. Review those permissions—avoid bare wildcards—then toggle the automation on in the **Automations** tab (new automations start **Paused**).
3. Local automations require the computer to stay awake (**Prevent sleep**); use Web cloud automations on Remote Agents if your laptop will be closed.

<details>
<summary>Self-check · Last good playtest was Tuesday and Friday's build never produced a report. What should the automation say?</summary>

It must flag Friday's missing report and compare only what exists—never treat missing data as a passing build.

</details>

[← Subagents, `/swarm`, and worktrees](09-parallel.md) · [More game workflows](recipes.md) · [Quick reference](reference.md)
