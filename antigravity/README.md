# Google Antigravity for Game Development

[Development Docs](../README.md) · **[Start the 15-minute lab](01-first-fix.md)** · [Quick reference](reference.md) · [Templates](#copy-into-your-project) · [More game workflows](recipes.md) · [Deep dives](#deep-dives-and-comparisons)

> You queue one medkit, reload your save, and cancel it twice. You walk away with 130 scrap instead of 100. Then you queue a second medkit and the stale cancel pays out again.

Use `/grill-me` and `/plan` to pin down the game rule before anyone edits code. Reproduce the bug from the trace and in a live local workbench with `/browser`. Then give Antigravity a scoped checkout, review its diff and artifacts, try to break the fix, and capture what you learned so the next session avoids the same trap. The whole case fits in [six rows of CSV](lab/playtest.csv).

```mermaid
flowchart LR
    A["Playtest<br/>6 events"] --> B["/grill-me + /plan<br/>Confirm the rule"]
    B --> C["/browser + replay<br/>Reproduce before editing"]
    C --> D["Antigravity<br/>Patch craft.mjs"]
    D --> E{"Tests, diff, and<br/>controls pass?"}
    E -- No --> D
    E -- Yes --> F["/learn + human review<br/>Decide what ships"]
```

This course works across the **Antigravity App**, **Antigravity CLI (`agy`)**, **IDE extensions**, and **Antigravity IDE**. Available features such as the built-in browser, `/swarm`, `/boost`, and cloud automations depend on your surface, plan, and workspace policy. [Get started](https://antigravity.google/docs/getting-started)

## Choose a path

| What you have | Start here | What you will leave with |
| --- | --- | --- |
| A checkout and 15 minutes | [01](01-first-fix.md) | A failing replay, a scoped fix, and verified before/after checks. |
| A vague bug report and open design choices | [02](02-plan-and-grill.md) → [03](03-evidence-and-browser.md) | An approved plan artifact, a checked CSV calculation, and a live `/browser` reproduction. |
| A patch you need to trust | [04](04-surfaces-and-sandbox.md) → [05](05-rules-and-permissions.md) → [06](06-review.md) | The right surface and sandbox, layered rules, and a review that breaks a tempting bad guard. |
| A team repeating the same checks | [07](07-skills-and-learn.md) → [08](08-mcp-plugins-hooks.md) → [09](09-parallel.md) → [10](10-release.md) | A reusable skill, MCP/hook setup, isolated parallel workers, and honest headless release checks. |

## Ten lessons

Times are estimates with Antigravity and Node.js 22+ already installed. Each lesson includes a copy-ready prompt and a way to check the answer.

| # | Lesson | Practice | Time |
| --- | --- | --- | --- |
| 01 | [One order, two refunds](01-first-fix.md) | Run the case from player report to verified patch. | 15 min |
| 02 | [Scope a bug with `/grill-me` and `/plan`](02-plan-and-grill.md) | Turn a short report into a decision and a reviewable plan artifact. | 10 min |
| 03 | [Read traces and verify in `/browser`](03-evidence-and-browser.md) | Check the arithmetic, rule out reload, and reproduce in the workbench UI. | 15 min |
| 04 | [Choose a surface and sandbox](04-surfaces-and-sandbox.md) | Pick App, CLI, IDE, or remote; inspect read-only before editing. | 15 min |
| 05 | [Layer rules, discovery, and permissions](05-rules-and-permissions.md) | Combine `AGENTS.md`, `.agents/rules/*.md`, and real sandbox limits. | 10 min |
| 06 | [Review a convincing but wrong patch](06-review.md) | Break a `pending.length === 0` guard and add a checkpoint preservation test. | 15 min |
| 07 | [Capture fixes with `/learn` and skills](07-skills-and-learn.md) | Turn a correction into a proposal artifact and a reusable `SKILL.md`. | 10 min |
| 08 | [Connect MCP servers, plugins, and hooks](08-mcp-plugins-hooks.md) | Compare extensions, wire a cross-platform `SessionStart` hook, and respect fail-open limits. | 15 min |
| 09 | [Delegate with subagents, `/swarm`, and worktrees](09-parallel.md) | Choose the lightest multi-agent pattern and isolate every writer. | 20 min |
| 10 | [Release checks, headless CI, and automations](10-release.md) | Run `agy -p` with JSON schema output, draft release notes, and schedule safely. | 15 min |

## Check your starting point

Try answering before expanding each question. Follow the link on the first one you miss.

<details>
<summary>Scrap jumps from 100 to 130 right after a reload and a second cancel. What does that prove?</summary>

It locates the first visible mismatch at step 4. Replaying two cancels *without* reloading tells you whether loading is necessary to trigger the bug. [Work through the evidence](03-evidence-and-browser.md).

</details>

<details>
<summary>Where should you put a rule that triggers only when editing crafting or save files?</summary>

Use a `.agents/rules/*.md` file with YAML frontmatter `trigger: glob` and `globs: "**/craft*.mjs, **/save*.mjs"`. Put universal rules in `AGENTS.md` and actual enforcement in tests and permissions. [Layer rules and permissions](05-rules-and-permissions.md).

</details>

<details>
<summary>A `PreToolUse` hook script crashes with a non-zero exit code. Is the risky command blocked?</summary>

No. User and workspace hooks in Antigravity fail open on execution errors, timeouts, or invalid JSON. Safety gates must catch errors and exit `0` with `{"decision": "deny", "reason": "..."}`. [Review hook behavior](08-mcp-plugins-hooks.md#2-try-a-cross-platform-sessionstart-hook).

</details>

### Get a personal learning path

Paste this into Antigravity from the course directory (or with the lesson table above).

```text
Use the ten lesson titles and practice goals to give me a placement
quiz. Ask one scenario at a time. Cover planning, evidence/browser
verification, rules and permissions, skills/hooks, and parallel work.
Wait for my answer before explaining the trade-off. After five
questions, recommend the two lessons that would help me most and one
exercise to prove I have improved.
```

## Copy into your project

| File | How to use it |
| --- | --- |
| [AGENTS.md example](templates/AGENTS.example.md) | Merge the relevant rules and verification commands into your project's `AGENTS.md`. |
| [Scoped rule example](templates/craft-rules.example.md) | Copy into `.agents/rules/craft-state.md` to activate only on matching files. |
| [Handoff](templates/handoff.md) | Fill in the blanks for a bug ticket, a new conversation, or another teammate. |
| [Refund review skill](templates/review-craft-refund/SKILL.md) | Copy into `.agents/skills/review-craft-refund/` in a practice checkout ([lesson 07](07-skills-and-learn.md)). |
| [Read-only custom subagent](templates/refund-auditor.md) | Copy into `.agents/agents/refund-auditor.md` in a practice checkout ([lesson 09](09-parallel.md)). |
| [Session hook and script](templates/hooks.example.json) | Copy `session-rev-hook.mjs` into `.agents/scripts/` and merge the hook entry into `.agents/hooks.json` ([lesson 08](08-mcp-plugins-hooks.md)). |
| [Headless report schema](templates/report-schema.json) | Pass to `agy -p --output-format json --json-schema` ([lesson 10](10-release.md)). |
| [Python SDK trace audit](templates/sdk_trace_audit.py) | Run a strict read-only Pydantic-validated audit via `google-antigravity` ([Python SDK](python-sdk.md)). |
| [Remote Agents setup](templates/environment.example.json) | Copy to `.agents/environment.json` for reproducible cloud setup ([Remote Agents](remote-agents.md)). |
| [Replay, workbench, and checks](lab/) | Run from a disposable checkout. The starter deliberately contains the double-refund bug. |

The lab uses synthetic data. Opening this repository leaves your Antigravity configuration untouched. Optional setup steps in lessons 05, 07, 08, and 09 state exactly which files you would copy or merge.

## Deep dives and comparisons

| Guide | What it covers |
| --- | --- |
| [Delivery lab: Codex vs. Antigravity](delivery-lab-comparison.md) | Run the exact `A17`/`B22` case from `codex-and-chatgpt/lab/` in Antigravity, reuse the same `SKILL.md`, and compare every phase side by side. |
| [Remote Agents, Remote Control, and SSH](remote-agents.md) | Compare all four remote modes, plan limits, `.agents/environment.json`, network secrets, cloud previews, and CLI limitations. |
| [Antigravity Python SDK](python-sdk.md) | Embed `google-antigravity` in Python QA/build tools with `response_schema`, policies, lifecycle hooks, `beta.workflows`, and offline LiteRT/Ollama models. |

## Take it into a game

- For a new game, wire your state replay into [an isolated test scene](../game-development.md#3-make-a-sandbox) before expanding the crafting or economy UI.
- For a port, record the same input sequence on both builds and check state with [the parity checklist](../reverse-engineering-and-porting.md#parity-verification-checklist).
- Coming from the sibling guide? Compare [Codex & ChatGPT for Game Development](../codex-and-chatgpt/README.md) with the [side-by-side delivery lab](delivery-lab-comparison.md) and the translation table in [reference.md](reference.md#coming-from-claude-code-or-codex).

The course format takes inspiration from [luongnv89/claude-howto](https://github.com/luongnv89/claude-howto) and the sibling [codex-and-chatgpt](../codex-and-chatgpt/README.md) guide. The crafting refund case, workbench, and exercises were written for Google Antigravity.
